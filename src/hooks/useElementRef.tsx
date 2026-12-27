import { useCallback, useLayoutEffect, useRef, useState } from "react";

type TextDirection = "ltr" | "rtl";

export const useElementRef = () => {
  const ref = useRef<HTMLElement | null>(null);
  const registeredElements = useRef(new Set<HTMLElement>());

  const [element, setElement] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const [direction, setDirection] = useState<TextDirection>("ltr");

  const selectElement = useCallback((nextElement: HTMLElement | null) => {
    ref.current = nextElement;
    setElement(nextElement);
  }, []);

  const selectRegisteredElement = useCallback(() => {
    const [nextElement = null] = registeredElements.current;
    selectElement(nextElement);
  }, [selectElement]);

  const register = useCallback(
    (nextElement: HTMLElement) => {
      registeredElements.current.add(nextElement);
      if (!ref.current) selectElement(nextElement);

      return () => {
        registeredElements.current.delete(nextElement);
        if (ref.current === nextElement) selectRegisteredElement();
      };
    },
    [selectElement, selectRegisteredElement]
  );

  const setRef = useCallback(
    (nextElement: HTMLElement | null) => {
      if (nextElement) {
        if (!ref.current) selectElement(nextElement);
        return;
      }

      const isRegistered =
        !!ref.current && registeredElements.current.has(ref.current);
      if (!isRegistered) selectRegisteredElement();
    },
    [selectElement, selectRegisteredElement]
  );

  useLayoutEffect(() => {
    if (!element) return;

    setWidth(element.getBoundingClientRect().width);
    setDirection(getComputedStyle(element).direction as TextDirection);

    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.borderBoxSize[0].inlineSize)
    );
    observer.observe(element, { box: "border-box" });

    return () => observer.disconnect();
  }, [element]);

  return { ref, setRef, register, width, direction };
};
