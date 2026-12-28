import { useEffect, useLayoutEffect, useState } from "react";

const PROBE_HEIGHT = "1000000px";

const isPageScroller = (element: HTMLElement): boolean =>
  element === document.body &&
  getComputedStyle(document.documentElement).overflowY === "visible";

// `overflow-x: hidden` also makes `overflowY` "auto", so check the height too.
const isScrolling = (element: HTMLElement): boolean =>
  element.scrollHeight > element.clientHeight + 1 &&
  ["auto", "scroll"].includes(getComputedStyle(element).overflowY) &&
  !isPageScroller(element);

const findScrollParent = (element: HTMLElement): HTMLElement | null => {
  const parent = element.parentElement;
  if (!parent || parent === document.documentElement) return null;
  return isScrolling(parent) ? parent : findScrollParent(parent);
};

const probeScrollParent = (container: HTMLElement): HTMLElement | null => {
  const { minHeight } = container.style;
  // Briefly make the list tall to see what scrolls.
  container.style.minHeight = PROBE_HEIGHT;
  const scrollParent = findScrollParent(container);
  container.style.minHeight = minHeight;
  return scrollParent;
};

export const useScrollParent = (container: HTMLElement | null) => {
  const [scrollParent, setScrollParent] = useState<
    HTMLElement | null | undefined
  >(undefined);

  useLayoutEffect(() => {
    if (container) setScrollParent(probeScrollParent(container));
  }, [container]);

  useEffect(() => {
    if (!container) return;
    const handleScroll = ({ target }: Event) => {
      if (target === (scrollParent ?? document)) return;
      if ((target as Node).contains(container)) {
        setScrollParent(findScrollParent(container));
      }
    };
    document.addEventListener("scroll", handleScroll, true);

    const observer = new ResizeObserver(() => {
      if (scrollParent && !isScrolling(scrollParent)) {
        requestAnimationFrame(() =>
          setScrollParent(probeScrollParent(container))
        );
      }
    });
    if (scrollParent) observer.observe(scrollParent);

    return () => {
      document.removeEventListener("scroll", handleScroll, true);
      observer.disconnect();
    };
  }, [container, scrollParent]);

  return scrollParent;
};
