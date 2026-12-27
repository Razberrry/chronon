import { useTimelineContext } from "../../context/timelineContext";
import type { ItemDefinition } from "../../types";

export type ItemPosition = {
  insetStartPixels: number;
  insetEndPixels: number;
  widthPixels: number;
};

export const useSimpleItem = ({
  span,
}: Pick<ItemDefinition, "span">): ItemPosition => {
  const { range, spanToPixels } = useTimelineContext();

  return {
    insetStartPixels: spanToPixels(span.start - range.start),
    insetEndPixels: spanToPixels(range.end - span.end),
    widthPixels: spanToPixels(span.end - span.start),
  };
};
