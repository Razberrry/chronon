import { useMemo } from "react";

import { useTimelineConversions } from "./useTimelineConversions";
import { useTimelineGeometry } from "./useTimelineGeometry";
import { useTimelinePan } from "./useTimelinePan";
import { DEFAULT_ZOOM_LIMITS } from "./zoomUtils";
import type {
  TimelineContext,
  UseTimelineProps,
  ZoomLimits,
} from "../types/timeline";

export const useTimeline = ({
  range,
  setRange,
  zoomLimits: zoomLimitsConfig,
}: UseTimelineProps): TimelineContext => {
  const { directionSign, ...geometry } = useTimelineGeometry();
  const { direction, timelineRef, viewportRef, sidebarWidth, viewportWidth } =
    geometry;

  const {
    spanToPixels,
    pixelsToSpan,
    getDeltaXFromScreenX,
    getSpanFromScreenX,
    getSpanFromScreenXForRange,
  } = useTimelineConversions({
    range,
    direction,
    directionSign,
    timelineRef,
    viewportRef,
    sidebarWidth,
    viewportWidth,
  });

  const zoomLimits = useMemo<ZoomLimits>(() => {
    const min =
      zoomLimitsConfig?.minRangeMilliseconds ??
      DEFAULT_ZOOM_LIMITS.minRangeMilliseconds;
    const max =
      zoomLimitsConfig?.maxRangeMilliseconds ??
      DEFAULT_ZOOM_LIMITS.maxRangeMilliseconds;

    const safeMin = Math.max(1, min);
    const safeMax = Math.max(safeMin, max);

    return {
      minRangeMilliseconds: safeMin,
      maxRangeMilliseconds: safeMax,
    };
  }, [
    zoomLimitsConfig?.minRangeMilliseconds,
    zoomLimitsConfig?.maxRangeMilliseconds,
  ]);

  const onPanEnd = useTimelinePan({
    directionSign,
    pixelsToSpan,
    getSpanFromScreenXForRange,
    setRange,
    zoomLimits,
  });

  return {
    ...geometry,
    range,
    spanToPixels,
    pixelsToSpan,
    getSpanFromScreenX,
    getDeltaXFromScreenX,
    onPanEnd,
    setRange,
    zoomLimits,
  };
};
