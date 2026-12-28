const isScrollable = (element: HTMLElement): boolean =>
  ["auto", "scroll"].includes(getComputedStyle(element).overflowY);

export const findScrollParent = (
  element: HTMLElement | null
): HTMLElement | null => {
  if (!element || element === document.body) return null;
  if (isScrollable(element)) return element;
  return findScrollParent(element.parentElement);
};
