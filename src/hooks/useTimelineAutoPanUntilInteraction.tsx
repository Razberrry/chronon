import { useLayoutEffect, useRef } from "react";

import { useTimelineContext } from "../context/timelineContext";
import { isZoomGesture } from "./zoomUtils";

const AUTOPAN_INTERVAL_MILLISECONDS = 1000;

/**
 * Moves the range along with the clock until the user pans or zooms. It pauses
 * while the tab is hidden and catches up when the tab is shown again.
 */
export const useTimelineAutoPanUntilInteraction = (): void => {
  const { timelineElement, setRange } = useTimelineContext();
  const hasUserInteractedRef = useRef(false);

  useLayoutEffect(() => {
    if (!timelineElement || hasUserInteractedRef.current) return;

    let timerId: number | undefined;
    let lastPanTime = Date.now();

    const panToNow = (): void => {
      const now = Date.now();
      const elapsed = now - lastPanTime;
      lastPanTime = now;
      setRange((range) => ({
        start: range.start + elapsed,
        end: range.end + elapsed,
      }));
    };

    const pause = (): void => {
      window.clearInterval(timerId);
      timerId = undefined;
    };

    const resume = (): void => {
      if (timerId !== undefined || hasUserInteractedRef.current) return;
      timerId = window.setInterval(panToNow, AUTOPAN_INTERVAL_MILLISECONDS);
    };

    const handleVisibilityChange = (): void => {
      if (document.visibilityState !== "visible") {
        pause();
      } else if (!hasUserInteractedRef.current) {
        panToNow();
        resume();
      }
    };

    const stop = (): void => {
      hasUserInteractedRef.current = true;
      pause();
    };

    const handleWheel = (event: WheelEvent): void => {
      if (isZoomGesture(event)) stop();
    };

    if (document.visibilityState === "visible") resume();

    timelineElement.addEventListener("pointerdown", stop, { passive: true });
    timelineElement.addEventListener("wheel", handleWheel, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      pause();
      timelineElement.removeEventListener("pointerdown", stop);
      timelineElement.removeEventListener("wheel", handleWheel);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [timelineElement, setRange]);
};
