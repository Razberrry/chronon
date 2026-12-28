import { useCallback, useRef, useState } from "react";

import type { RegisterElement } from "../types";

type Box = "content-box" | "border-box";

const HORIZONTAL_EDGES = [
  "paddingLeft",
  "paddingRight",
  "borderLeftWidth",
  "borderRightWidth",
] as const;

const measureWidth = (element: HTMLElement, box: Box): number => {
  const style = getComputedStyle(element);
  const width = Number.parseFloat(style.width);
  if (Number.isNaN(width)) return element.getBoundingClientRect().width;
  if (style.boxSizing === box) return width;

  const edges = HORIZONTAL_EDGES.reduce(
    (sum, edge) => sum + (Number.parseFloat(style[edge]) || 0),
    0
  );
  return box === "border-box" ? width + edges : Math.max(0, width - edges);
};

/**
 * Tracks the width of one element out of all those registered: the earliest
 * preferred one, or the earliest of any kind if none is preferred. The next in
 * line takes over when it is removed. `width` is undefined until measured.
 */
export const useElementWidth = (box: Box) => {
  const elementRef = useRef<HTMLElement | null>(null);
  const candidatesRef = useRef(new Map<HTMLElement, boolean>());
  const observerRef = useRef<ResizeObserver | null>(null);
  const releaseRefElement = useRef<(() => void) | null>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  const observeBestCandidate = useCallback((keepWidth = false) => {
    const candidates = [...candidatesRef.current];
    const best = candidates.find(([, preferred]) => preferred) ?? candidates[0];
    const element = best?.[0] ?? null;
    if (element === elementRef.current) return;

    observerRef.current?.disconnect();
    observerRef.current = null;
    elementRef.current = element;

    if (!element) {
      if (!keepWidth) setWidth(undefined);
      return;
    }

    setWidth(measureWidth(element, box));
    const observer = new ResizeObserver(([entry]) => {
      const size =
        box === "border-box" ? entry?.borderBoxSize : entry?.contentBoxSize;
      setWidth(size?.[0]?.inlineSize ?? measureWidth(element, box));
    });
    observer.observe(element, { box });
    observerRef.current = observer;
  }, [box]);

  const register = useCallback<RegisterElement>(
    (element, preferred = true) => {
      candidatesRef.current.set(element, preferred);
      observeBestCandidate();

      return (keepWidth) => {
        candidatesRef.current.delete(element);
        observeBestCandidate(keepWidth);
      };
    },
    [observeBestCandidate]
  );

  // For a single element. Elements that share a measurement should use
  // `register`, because a ref callback can't tell which element was removed.
  const setRef = useCallback(
    (element: HTMLElement | null) => {
      if (!element) {
        releaseRefElement.current?.();
        releaseRefElement.current = null;
      } else if (!releaseRefElement.current) {
        releaseRefElement.current = register(element);
      }
    },
    [register]
  );

  return { ref: elementRef, setRef, register, width };
};
