# chronon-timeline

A headless (no-UI) React timeline library built around a **composition pattern**: you compose `Timeline`, `Row`, `Subrow`, `Item`, `TimeAxis`, etc. and bring your own UI/content. The library provides layout, positioning, and interaction hooks (pan/zoom), but does not ship “opinionated” visuals.

## Install

```bash
npm install chronon-timeline
```

### Peer dependencies

This package expects these to be provided by the consuming app:

- `react`
- `react-dom`

## What “headless” means here

- You render your own `Item` content and row sidebars (labels, buttons, etc).
- Styling is up to you. Components expose stable class hooks like `TlTimeline-*` and most accept a `classes` prop so you can attach your own classNames.
- Interaction behavior (mouse pan + wheel zoom) is opt-in via hooks.

## Basic usage

At a minimum:

1. Keep a `range` in state.
2. Call `useTimeline({ range, setRange })`.
3. Wrap your timeline in `TimelineContextProvider`.
4. Compose rows/items.

## Subrows (lanes)

`Subrow` is a lightweight “lane” container inside a `Row`.

- A `Row` typically represents a single track (e.g. a person, a machine, a category).
- A `Subrow` represents one **lane** within that row.
- You render items inside `Subrow`, and the library positions each `Item` horizontally based on its `span` and the current `range`.
- If items in the same row overlap in time, you usually place them into **multiple subrows** so they don’t visually overlap.

The simplest way to do that is to pre-group your items into lanes per row using `groupItemsToSubrows(items, range)` (pure utility), then render:

- `Row` (per row)
- `Subrow` (per lane)
- `Item` (per item)

### `useVisibleTimelineItems`

If you want the library to do “visible-range aware” grouping for you, use `useVisibleTimelineItems({ rows, items })` inside a provider.

What it does:

- Reads the current `range` from `TimelineContextProvider`.
- Filters `items` to only those intersecting the visible `range`.
- Groups the visible items into non-overlapping lanes per row (`subrowsByRow`).
- Returns:
  - `subrowsByRow: Record<rowId, ItemDefinition[][]>` (lanes)
  - `rowIdWithMostVisibleLanes` (handy for choosing which row to measure/attach refs to)
  - `isWeekly` (a convenience flag based on range length; currently used to switch to full-day spans)

Example:

```tsx
import React from "react";
import {
  Row,
  Subrow,
  Item,
  useVisibleTimelineItems,
  type ItemDefinition,
  type RowDefinition,
} from "chronon-timeline";

export function Rows({
  rows,
  items,
}: {
  rows: RowDefinition[];
  items: ItemDefinition[];
}) {
  const { subrowsByRow } = useVisibleTimelineItems({ rows, items });

  return rows.map((row) => (
    <Row key={row.id} {...row} subrowHeight={48}>
      {subrowsByRow[row.id]?.map((lane, laneIndex) => (
        <Subrow key={`${row.id}-${laneIndex}`}>
          {lane.map((it) => (
            <Item key={it.id} id={it.id} span={it.span}>
              {/* Your UI */}
              <div>{it.id}</div>
            </Item>
          ))}
        </Subrow>
      ))}
    </Row>
  ));
}
```

```tsx
import React, { useMemo, useState } from "react";
import {
  Timeline,
  TimelineContextProvider,
  Row,
  Subrow,
  Item,
  useTimeline,
  type Range,
  type ItemDefinition,
  type RowDefinition,
  groupItemsToSubrows,
} from "chronon-timeline";

export function MyTimeline({
  rows,
  items,
}: {
  rows: RowDefinition[];
  items: ItemDefinition[];
}) {
  const [range, setRange] = useState<Range>(() => {
    const now = Date.now();
    return { start: now - 1000 * 60 * 60 * 6, end: now + 1000 * 60 * 60 * 6 };
  });

  const timelineContext = useTimeline({ range, setRange });

  const subrowsByRow = useMemo(() => groupItemsToSubrows(items, range), [items, range]);

  return (
    <TimelineContextProvider {...timelineContext}>
      <Timeline dir="ltr">
        {rows.map((row) => (
          <Row key={row.id} {...row} subrowHeight={48}>
            {subrowsByRow[row.id]?.map((lane, laneIndex) => (
              <Subrow key={`${row.id}-${laneIndex}`}>
                {lane.map((it) => (
                  <Item key={it.id} id={it.id} span={it.span}>
                    {/* Bring your own UI */}
                    <div style={{ background: "black", color: "white", borderRadius: 6, padding: 8 }}>
                      {it.id}
                    </div>
                  </Item>
                ))}
              </Subrow>
            ))}
          </Row>
        ))}
      </Timeline>
    </TimelineContextProvider>
  );
}
```

## Long lists: `LazyList`

`LazyList` only mounts the children near the visible area, so pan/zoom stays fast with thousands of rows. Put it inside `Timeline` and wrap whatever repeats. It follows the nearest scrollable parent, or the page if there is none:

```tsx
<Timeline dir="ltr">
  <div style={{ maxHeight: 400, overflowY: "auto" }}>
    <LazyList>
      {rows.map((row) => (
        <Row key={row.id} sidebar={<div style={{ width: 160 }}>{row.title}</div>}>
          {/* items */}
        </Row>
      ))}
    </LazyList>
  </div>
</Timeline>
```

A child can also be your own component with several rows inside, such as a collapsible group. The whole group mounts and unmounts together:

```tsx
<LazyList>
  {groups.map((group) => (
    <Group key={group.id} group={group} />
  ))}
</LazyList>
```

- Give every child a stable `key`.
- `overscan` is how many pixels beyond the visible area stay mounted, above and below. The default is `200`. Raise it if children appear late during fast scrolling: `<LazyList overscan={600}>`.
- The scrollable parent needs a limited height (`height`, `maxHeight` or flex). If it grows to fit its content, every child counts as visible and gets mounted.
- State inside a child is lost when it scrolls far enough away to unmount. Use `useLazyListState` for state that should survive, such as open/closed.
- Give every sidebar the same width, so all rows line up with the time axis.
- Pass `classes={{ content }}` to each `Row` to control its height. Without it, `Row` uses its default height of 400px.

### State that survives scrolling: `useLazyListState`

It works like `useState`, but `LazyList` keeps the value while the child is unmounted:

```tsx
function Group({ group }: { group: GroupData }) {
  const [isOpen, setIsOpen] = useLazyListState(false);
  // ...
}
```

- The value belongs to the `LazyList` child the component is in, found by that child's `key`.
- For more than one value per child, pass a name: `useLazyListState(0, "page")`.
- Outside a `LazyList` it behaves like `useState`.
- Values reset when their child is removed from the list, or when the `LazyList` itself unmounts.

`VirtualizedRow` is different: it virtualizes the lanes inside a single row.

## Interaction (mouse pan + wheel zoom)

Call `useTimelineBehavior()` somewhere inside your `TimelineContextProvider` tree (it attaches listeners to the timeline element).

What it does:

- Enables horizontal **mouse/touchpad drag to pan** the visible range.
- Enables **wheel zoom** when using a “zoom gesture” (`ctrl`/`cmd` + wheel).
- Batches pan/zoom updates to animation frames to avoid over-updating state.
- Suppresses the click that can occur right after a drag.
- Runs `useTimelineAutoPanUntilInteraction()` + `useTimelineMousePanAndZoom()` under the hood.

```tsx
import { useTimelineBehavior } from "chronon-timeline";

function TimelineInteractions() {
  useTimelineBehavior();
  return null;
}
```

Then render `<TimelineInteractions />` inside your provider.

## Time axis + cursor + grid lines

```tsx
import React from "react";
import {
  Row,
  TimeGridLines,
  TimeAxis,
  TimeCursor,
  TIME_AXIS_MARKERS,
  HOUR_AXIS_MARKERS,
  type GridLineDefinition,
} from "chronon-timeline";

const GRID_LINE_DEFINITIONS: GridLineDefinition[] = [
  { value: 60 * 60 * 1000, minRangeSize: 0, maxRangeSize: 24 * 60 * 60 * 1000 },
];

export function Overlay() {
  return (
    <>
      <TimeCursor at={new Date()} />
      <TimeAxis timeAxisMarkers={HOUR_AXIS_MARKERS} />
      <TimeAxis timeAxisMarkers={TIME_AXIS_MARKERS} />
    </>
  );
}

// Grid lines belong inside a row, behind its subrows.
export function RowWithGridLines({ children }: { children: React.ReactNode }) {
  return (
    <Row background={<TimeGridLines gridLineDefinitions={GRID_LINE_DEFINITIONS} />}>
      {children}
    </Row>
  );
}
```

`TimeGridLines` uses `gridLineDefinitions` (`GridLineDefinition[]`) to decide where to draw vertical lines based on the visible range. Render it inside a `Row`: lines are positioned relative to the row content, so placing it directly in `Timeline` shifts them by the sidebar width.

`HOUR_AXIS_MARKERS` only shows labels for ranges between 30 minutes and 2 hours; its axis is empty otherwise. To choose the language of weekday names, use `createTimeAxisMarkers({ locale: "en" })` and `createHourAxisMarkers({ locale: "en" })`. Call them outside your component, so the markers aren't rebuilt on every render.

## Styling

- Components render with class hooks like `TlTimeline-rowWrapper`, `TlTimeline-item`, etc.
- Most components accept a `classes` prop to let you provide your own classNames without relying on DOM structure.
- The library's styles are in a CSS layer named `chronon-timeline`, placed before your own CSS, so your styles override them. This works for Tailwind utilities too, and needs a browser from 2022 or later.
- A row's content area is 400px high by default. Change it with the `--tl-row-height` CSS variable, or pass `classes.content` to replace the default height.
- Give every row's sidebar the same width, or the rows won't line up. `Sidebar` is 5rem wide by default; change it with `classes.sidebar`.
- The cursor and grid lines are white by default. Change the cursor with `classes={{ cursor: "..." }}`, and grid lines with CSS on `.TlTimeline-gridLine`.

## Refs

`Timeline`, `Row`, `VirtualizedRow`, `Subrow` and `Item` accept a `ref` to their outer element.

The timeline takes its width from one row. By default that is the first one mounted; set `ignoreRefs` on rows that should only be measured when there is no other. To measure only the busiest row:

```tsx
<Row ignoreRefs={row.id !== rowIdWithMostVisibleLanes}>
```

## Utility exports

The package also exports helpers for generating and grouping items/rows:

- `generateRows`, `generateItems`, `generateRandomSpan`, `generateFixedLengthItems`, `generateDeterministicItems`
- `groupItemsToRows`, `groupItemsToSubrows`, `groupItemsByRowSorted`, `sortItemsByStart`
- `mapItemsToFullDaySpans`, `filterItemsBySpan`

## Changes since 0.2.x

- Your styles now override the default styles, so styles that used to be ignored may start to apply.
- In left-to-right timelines, scrolling up now zooms in, as it already did in right-to-left ones.
- Dragging never changes the length of the range, even outside the zoom limits.
- Pan and zoom work wherever the hook runs inside the provider, and by touch.
- Auto-pan continues after the tab was hidden, and catches up with the clock.
- Day labels and grid lines follow local time across clock changes, and every grid line definition is drawn.
- `Sidebar` shows the row's id, or its children, instead of the word "Subrow", and is 5rem wide by default.
- `useItemWrapper` is now called `useSimpleItem`. The old name still works.
- `LazyList` mounts only the rows near the visible area.
- `react-virtuoso` is installed automatically, so you no longer need to add it yourself.
- `require("chronon-timeline")` works, and React is no longer partly bundled.
- `Item` has an extra `TlTimeline-itemOffset` element around `TlTimeline-itemContent`. CSS that relies on the exact nesting may need updating. When an item is partly offscreen, `classes.content` now covers only its visible part.
- Items use `box-sizing: border-box`, so padding no longer changes their width.
- `Timeline` accepts `classes={{ timeline: "..." }}`, and the main components accept a `ref`.
- Time axis ticks are visible at the default height.
- The axis lines up with rows that have padded sidebars or none, and stays aligned as rows are added and removed.
- `TimeCursor` no longer breaks when `at` changes between empty and set.
- Deprecated, with no effect: `classes.content` on `SimpleItem`, and the `TimelineRangeToolbarClasses` type.

## Development

`npm run dev` opens the demo in `example/`.

```bash
npm run dev
npm run build
npm run lint
```
