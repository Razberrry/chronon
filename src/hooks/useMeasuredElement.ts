import { useContext, useLayoutEffect, useRef } from "react";

import { lazyListMountedContext } from "../components/lazyList/lazyListMountedContext";
import type { RegisterElement } from "../types";

interface MeasuredElementOptions {
  enabled?: boolean;
  preferred?: boolean;
}

export const useMeasuredElement = (
  register: RegisterElement,
  { enabled = true, preferred = true }: MeasuredElementOptions = {}
) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef(false);
  const isLazyListMountedRef = useContext(lazyListMountedContext);

  // Declared first, so that on unmount it is cleaned up before the next effect.
  useLayoutEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useLayoutEffect(() => {
    if (!enabled || !elementRef.current) return;
    const withdraw = register(elementRef.current, preferred);

    return () => {
      // A row that unmounts while its list stays is only scrolled out of view,
      // so its width still holds.
      const isOutOfView =
        !isMountedRef.current && !!isLazyListMountedRef?.current;
      withdraw(isOutOfView);
    };
  }, [register, enabled, preferred, isLazyListMountedRef]);

  return elementRef;
};
