import { useCallback } from "react";

import type { OnPanEnd, TimelinePanOptions } from "../types";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const useTimelinePan = ({
  directionSign,
  pixelsToSpan,
  getSpanFromScreenXForRange,
  setRange,
  zoomLimits,
}: TimelinePanOptions): OnPanEnd =>
  useCallback<OnPanEnd>(
    (event) => {
      setRange((prevRange) => {
        const shift = pixelsToSpan(event.deltaX, prevRange) * directionSign;
        const start = prevRange.start + shift;
        const end = prevRange.end + shift;

        const duration = Math.max(1, prevRange.end - prevRange.start);
        const nextDuration = clamp(
          duration - pixelsToSpan(event.deltaY, prevRange),
          Math.min(zoomLimits.minRangeMilliseconds, duration),
          Math.max(zoomLimits.maxRangeMilliseconds, duration)
        );

        if (event.deltaY === 0 || nextDuration === duration) {
          return shift === 0 ? prevRange : { start, end };
        }

        const anchor =
          event.clientX === undefined
            ? 0.5
            : clamp(
                (getSpanFromScreenXForRange(event.clientX, prevRange) -
                  prevRange.start) /
                  duration,
                0,
                1
              );
        const nextStart = start + anchor * (duration - nextDuration);
        return { start: nextStart, end: nextStart + nextDuration };
      });
    },
    [
      directionSign,
      pixelsToSpan,
      getSpanFromScreenXForRange,
      setRange,
      zoomLimits,
    ]
  );
