import { useCallback, useRef, useState } from "react";

import type { TimelineGeometry } from "../types/index";
import { getTextDirection } from "./useElementRef";
import { useElementWidth } from "./useElementWidth";

export const useTimelineGeometry = (): TimelineGeometry => {
  const timelineRef = useRef<HTMLElement | null>(null);
  const [timelineElement, setTimelineElement] = useState<HTMLElement | null>(
    null
  );
  const [direction, setDirection] = useState<CanvasDirection>("ltr");

  const setTimelineRef = useCallback((element: HTMLElement | null) => {
    timelineRef.current = element;
    setTimelineElement(element);
    if (element) setDirection(getTextDirection(element));
  }, []);

  const viewport = useElementWidth("content-box");
  const sidebar = useElementWidth("border-box");

  // Keep the last widths while there are no rows, so the axis doesn't jump.
  const widthsRef = useRef({ viewportWidth: 0, sidebarWidth: 0 });
  if (viewport.width !== undefined) {
    widthsRef.current = {
      viewportWidth: viewport.width,
      sidebarWidth: sidebar.width ?? 0,
    };
  }

  return {
    timelineRef,
    timelineElement,
    setTimelineRef,
    viewportRef: viewport.ref,
    setViewportRef: viewport.setRef,
    registerViewport: viewport.register,
    sidebarRef: sidebar.ref,
    setSidebarRef: sidebar.setRef,
    registerSidebar: sidebar.register,
    ...widthsRef.current,
    direction,
    setDirection,
    directionSign: direction === "rtl" ? -1 : 1,
  };
};
