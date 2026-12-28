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
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const isInLazyList = useContext(lazyListItemContext) !== null;

  useLayoutEffect(() => {
    if (!enabled || !elementRef.current) return;
    const withdraw = register(elementRef.current, preferred);

    // Still enabled means the row unmounted, so in a LazyList it only scrolled away.
    return () => withdraw(isInLazyList && enabledRef.current);
  }, [register, enabled, preferred, isInLazyList]);

  return elementRef;
};
