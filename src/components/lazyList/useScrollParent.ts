import { useLayoutEffect, useState } from "react";

// Taller than any screen, so that whatever limits the list's height overflows.
const PROBE_HEIGHT = "1000000px";

/** Whether scrolling `<body>` is handed over to the page. */
const isPageScroller = (element: HTMLElement): boolean =>
  element === document.body &&
  getComputedStyle(document.documentElement).overflowY === "visible";

// `overflow-y: auto` alone isn't enough: browsers also report it for elements
// with only `overflow-x: hidden`, which grow with their content.
const isScrolling = (element: HTMLElement): boolean =>
  element.scrollHeight > element.clientHeight + 1 &&
  ["auto", "scroll"].includes(getComputedStyle(element).overflowY) &&
  !isPageScroller(element);

const findScrollParent = (element: HTMLElement): HTMLElement | null => {
  const parent = element.parentElement;
  if (!parent || parent === document.documentElement) return null;
  return isScrolling(parent) ? parent : findScrollParent(parent);
};

/** Finds what would scroll if the list were long, before it has any rows. */
const probeScrollParent = (container: HTMLElement): HTMLElement | null => {
  const { minHeight } = container.style;
  container.style.minHeight = PROBE_HEIGHT;
  const scrollParent = findScrollParent(container);
  container.style.minHeight = minHeight;
  return scrollParent;
};

/**
 * The element that scrolls `container`: null for the page, and undefined until
 * known. Follows along when another element starts to scroll it.
 */
export const useScrollParent = (container: HTMLElement | null) => {
  const [scrollParent, setScrollParent] = useState<
    HTMLElement | null | undefined
  >(undefined);

  useLayoutEffect(() => {
    if (container) setScrollParent(probeScrollParent(container));
  }, [container]);

  useLayoutEffect(() => {
    if (!container || scrollParent === undefined) return;

    const update = () => setScrollParent(findScrollParent(container));

    const handleScroll = ({ target }: Event) => {
      const scrolled = target === document ? null : (target as HTMLElement);
      if (scrolled === scrollParent) return;
      if (scrolled === null || scrolled.contains(container)) update();
    };
    document.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    });

    // It may have stopped limiting the list's height.
    const observer = new ResizeObserver(() => {
      if (scrollParent && !isScrolling(scrollParent)) update();
    });
    if (scrollParent) observer.observe(scrollParent);

    return () => {
      document.removeEventListener("scroll", handleScroll, { capture: true });
      observer.disconnect();
    };
  }, [container, scrollParent]);

  return scrollParent;
};
