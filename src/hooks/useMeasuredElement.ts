import { useContext, useLayoutEffect, useRef } from "react";

import { lazyListItemContext } from "../components/lazyList/useLazyListState";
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
  const isInLazyList = useContext(lazyListItemContext) !== null;

  useLayoutEffect(() => {
    if (!enabled || !elementRef.current) return;
    const withdraw = register(elementRef.current, preferred);

    // Rows in a LazyList also unmount when they are only scrolled away.
    return () => withdraw(isInLazyList);
  }, [register, enabled, preferred, isInLazyList]);

  return elementRef;
};
