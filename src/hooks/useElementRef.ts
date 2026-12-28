import { useCallback, useState } from "react";

import { useElementWidth } from "./useElementWidth";

type TextDirection = "ltr" | "rtl";

export const getTextDirection = (element: HTMLElement): TextDirection =>
  getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";

export const useElementRef = () => {
  const { ref, setRef: setWidthRef, width } = useElementWidth("content-box");
  const [direction, setDirection] = useState<TextDirection>("ltr");

  const setRef = useCallback(
    (element: HTMLElement | null) => {
      setWidthRef(element);
      if (element) setDirection(getTextDirection(element));
    },
    [setWidthRef]
  );

  return { ref, setRef, width, direction };
};
