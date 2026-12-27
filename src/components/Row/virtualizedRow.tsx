import React, { useState } from "react";
import { Virtuoso } from "react-virtuoso";

import TimeGridLines from "../timeGridLines/TimeGridLines";
import type { RowProps } from "./row";
import RowLayout from "./RowLayout";

// The default minimum height of a subrow, 2.5rem.
const DEFAULT_SUBROW_HEIGHT = 40;

export interface VirtualizedRowProps extends RowProps {
  /** Render only the subrows near the visible area. Off by default. */
  virtualizeSubrows?: boolean;
  /** How many extra subrows to render above and below. */
  virtualSubrowOverscan?: number;
}

const isGridLines = (child: React.ReactNode) =>
  React.isValidElement(child) && child.type === TimeGridLines;

const VirtualizedRow = React.forwardRef<HTMLDivElement, VirtualizedRowProps>(
  function VirtualizedRow(
    {
      children,
      background,
      virtualizeSubrows = false,
      virtualSubrowOverscan = 6,
      ...rowProps
    },
    ref
  ) {
    const [scrollContainer, setScrollContainer] =
      useState<HTMLDivElement | null>(null);

    if (!virtualizeSubrows) {
      return (
        <RowLayout {...rowProps} background={background} ref={ref}>
          {children}
        </RowLayout>
      );
    }

    // Grid lines span the whole row, so they can't be one of the virtual lanes.
    const childList = React.Children.toArray(children);
    const gridLines = childList.filter(isGridLines);
    const subrows = childList.filter((child) => !isGridLines(child));

    const overscanPixels =
      (rowProps.subrowHeight ?? DEFAULT_SUBROW_HEIGHT) * virtualSubrowOverscan;

    return (
      <RowLayout
        {...rowProps}
        background={
          <>
            {background}
            {gridLines}
          </>
        }
        ref={ref}
        scrollContainerRef={setScrollContainer}
      >
        {scrollContainer && (
          <Virtuoso
            totalCount={subrows.length}
            customScrollParent={scrollContainer}
            increaseViewportBy={{
              top: overscanPixels,
              bottom: overscanPixels,
            }}
            defaultItemHeight={rowProps.subrowHeight}
            itemContent={(index) => (
              <div data-index={index}>{subrows[index]}</div>
            )}
          />
        )}
      </RowLayout>
    );
  }
);

export default VirtualizedRow;
