import React, {
  type PropsWithChildren,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import clsx from "clsx";

import { useTimelineContext } from "../../context/timelineContext";
import type { TimelineClasses } from "../../types";

import "./timeline.base.css";

export interface TimelineContainerProps extends PropsWithChildren {
  dir?: "ltr" | "rtl";
  classes?: TimelineClasses;
}

const Timeline = React.forwardRef<HTMLDivElement, TimelineContainerProps>(
  function Timeline({ children, dir = "rtl", classes }, ref) {
    const { setTimelineRef, setDirection } = useTimelineContext();
    const elementRef = useRef<HTMLDivElement | null>(null);

    // Doesn't depend on `ref`, so a new ref callback on every render doesn't
    // detach the timeline.
    const setElement = useCallback(
      (element: HTMLDivElement | null) => {
        elementRef.current = element;
        setTimelineRef(element);
      },
      [setTimelineRef]
    );
    useImperativeHandle(ref, () => elementRef.current as HTMLDivElement, []);

    useLayoutEffect(() => setDirection(dir), [setDirection, dir]);

    return (
      <div
        ref={setElement}
        className={clsx("TlTimeline-timeline", classes?.timeline)}
        dir={dir}
      >
        {children}
      </div>
    );
  }
);

export default Timeline;
