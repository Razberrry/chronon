import { useLayoutEffect, useRef } from "react";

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

  useLayoutEffect(() => {
    if (!enabled || !elementRef.current) return;
    return register(elementRef.current, preferred);
  }, [register, enabled, preferred]);

  return elementRef;
};
