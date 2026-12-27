import React from "react";
import clsx from "clsx";

import "./timeCursor.base.css";
import { useTimelineContext } from "../../context/timelineContext";
import type { TimelineCursorClasses } from "../../types";

export interface TimeCursorProps {
  at?: Date;
  classes?: TimelineCursorClasses;
}

const TimeCursor = ({ at, classes }: TimeCursorProps) => {
  const { range, direction, sidebarWidth, viewportWidth, spanToPixels } =
    useTimelineContext();

  const time = at?.getTime();
  // Written so that an invalid date (NaN) counts as not visible.
  const isVisible =
    viewportWidth > 0 &&
    time !== undefined &&
    time > range.start &&
    time < range.end;
  if (!isVisible) return null;

  const side = direction === "rtl" ? "right" : "left";
  const sideDelta = sidebarWidth + spanToPixels(time - range.start);

  return (
    <div
      className={clsx(
        "TlTimeline-cursor",
        `TlTimeline-cursor--${side}`,
        classes?.cursor
      )}
      style={{ position: "absolute", [side]: `${sideDelta}px` }}
    />
  );
};

export default TimeCursor;
