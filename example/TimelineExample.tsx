import React, { useEffect, useState } from "react";
import { hoursToMilliseconds } from "date-fns";

import {
  HOUR_AXIS_MARKERS,
  Item,
  Row,
  Sidebar,
  Subrow,
  TIME_AXIS_MARKERS,
  TimeAxis,
  TimeCursor,
  TimeGridLines,
  Timeline,
  useTimelineBehavior,
  useVisibleTimelineItems,
} from "../src";
import type { ItemDefinition, RowDefinition } from "../src";

const GRID_LINE_DEFINITIONS = [
  { value: hoursToMilliseconds(1), minRangeSize: hoursToMilliseconds(0), maxRangeSize: hoursToMilliseconds(24) },
  { value: hoursToMilliseconds(6), minRangeSize: hoursToMilliseconds(0),maxRangeSize: hoursToMilliseconds(24)  },
];

const NowCursor = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  return <TimeCursor at={now} />;
};

export interface TimelineProps {
  rows: RowDefinition[];
  items: ItemDefinition[];
}

export const TimelineExample = ({ rows, items }: TimelineProps) => {
  useTimelineBehavior();
  const { subrowsByRow, rowIdWithMostVisibleLanes } = useVisibleTimelineItems({
    rows,
    items,
  });

  return (
    <Timeline>
      <NowCursor />
      <TimeAxis timeAxisMarkers={HOUR_AXIS_MARKERS} />
      <TimeAxis timeAxisMarkers={TIME_AXIS_MARKERS} />
      {rows.map((row) => (
        <Row
          {...row}
          key={row.id}
          sidebar={<Sidebar row={row} />}
          ignoreRefs={row.id !== rowIdWithMostVisibleLanes}
          subrowHeight={60}
        >
          <TimeGridLines gridLineDefinitions={GRID_LINE_DEFINITIONS} />
          {subrowsByRow[row.id]?.map((subrowItems, laneIndex) => (
            <Subrow
              key={`${row.id}-lane-${laneIndex}`}
            >
              {subrowItems.map((item) => (
                <Item key={item.id} span={item.span}>
                  גזרת שדרה {item.id}
                </Item>
              ))}
            </Subrow>
          ))}
        </Row>
      ))}
    </Timeline>
  );
};
