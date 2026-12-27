import { useMemo } from "react";

import { hoursToMilliseconds } from "date-fns";

import { useTimelineContext } from "../context/timelineContext";
import type { ItemDefinition, RowDefinition } from "../types";
import {
  groupItemsToSubrows,
  mapItemsToFullDaySpans,
} from "../utils";

export interface UseVisibleTimelineItemsParams {
  rows: RowDefinition[];
  items: ItemDefinition[];
}

export interface UseVisibleTimelineItemsResult {
  subrowsByRow: Record<string, ItemDefinition[][]>;
  rowIdWithMostVisibleLanes?: string;
  isWeekly: boolean;
}

export const useVisibleTimelineItems = ({
  rows,
  items,
}: UseVisibleTimelineItemsParams): UseVisibleTimelineItemsResult => {
  const { range } = useTimelineContext();

  // Rounded because zooming produces fractional milliseconds.
  const isWeekly =
    Math.round(range.end - range.start) >= hoursToMilliseconds(7 * 24);

  const displayedItems = useMemo(
    () => (isWeekly ? mapItemsToFullDaySpans(items) : items),
    [items, isWeekly]
  );

  const subrowsByRow = useMemo(
    () =>
      groupItemsToSubrows(displayedItems, {
        start: range.start,
        end: range.end,
      }),
    [displayedItems, range.start, range.end]
  );

  const rowIdWithMostVisibleLanes = useMemo(() => {
    let selectedRowId: string | undefined;
    let highestLaneCount = -1;

    for (const row of rows) {
      const laneCount = subrowsByRow[row.id]?.length ?? 0;
      if (laneCount > highestLaneCount) {
        highestLaneCount = laneCount;
        selectedRowId = row.id;
      }
    }

    return selectedRowId ?? rows[0]?.id;
  }, [rows, subrowsByRow]);

  return {
    subrowsByRow,
    rowIdWithMostVisibleLanes,
    isWeekly,
  };
};
