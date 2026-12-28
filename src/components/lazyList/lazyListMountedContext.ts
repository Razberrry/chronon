import { createContext, type RefObject } from "react";

/** Whether the surrounding `LazyList` is mounted; null outside of one. */
export const lazyListMountedContext = createContext<RefObject<boolean> | null>(
  null
);
