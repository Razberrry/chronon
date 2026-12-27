import { useMemo } from "react";

import { useTimelineConversions } from "./useTimelineConversions";
import { useTimelineGeometry } from "./useTimelineGeometry";
import { useTimelinePan } from "./useTimelinePan";
import { DEFAULT_ZOOM_LIMITS } from "./zoomUtils";
import {
  TimelineContext,
  UseTimelineProps,
  ZoomLimits,
} from "../types/timeline";

export const useTimeline = ({
  range,
  setRange,
  zoomLimits: zoomLimitsConfig,
}: UseTimelineProps): TimelineContext => {
  const {
    timelineRef,
    setTimelineRef,
    viewportRef,
    setViewportRef,
    registerViewport,
    sidebarRef,
    setSidebarRef,
    registerSidebar,
    sidebarWidth,
    direction,
    directionSign,
    viewportWidth,
  } = useTimelineGeometry();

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
    viewportWidth,
    zoomLimits,
  });

  return {
    range,
    direction,
    timelineRef,
    setTimelineRef,
    viewportRef,
    setViewportRef,
    registerViewport,
    viewportWidth,
    sidebarRef,
    setSidebarRef,
    registerSidebar,
    sidebarWidth,
    spanToPixels,
    pixelsToSpan,
    getSpanFromScreenX,
    getDeltaXFromScreenX,
    onPanEnd,
    setRange,
    zoomLimits,
  };
};
