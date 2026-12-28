import { useLayoutEffect, useRef } from "react";

import { useTimelineContext } from "../context/timelineContext";

export const useMeasuredRow = (ignoreRefs: boolean) => {
  const { registerSidebar, registerViewport } = useTimelineContext();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (ignoreRefs || !sidebarRef.current || !viewportRef.current) return;

    const unregisterSidebar = registerSidebar(sidebarRef.current);
    const unregisterViewport = registerViewport(viewportRef.current);

    return () => {
      unregisterSidebar();
      unregisterViewport();
    };
  }, [ignoreRefs, registerSidebar, registerViewport]);

  return { sidebarRef, viewportRef };
};
