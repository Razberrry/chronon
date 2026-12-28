import { createContext, useContext, useEffect, useState } from "react";

export type ItemState = Map<string, unknown>;

export const lazyListItemContext = createContext<ItemState | null>(null);

export const LazyListItemProvider = lazyListItemContext.Provider;

export const useLazyListState = <Value>(
  initialValue: Value | (() => Value),
  name = "state"
) => {
  const itemState = useContext(lazyListItemContext);
  const [value, setValue] = useState<Value>(
    itemState?.has(name) ? () => itemState.get(name) as Value : initialValue
  );

  useEffect(() => {
    itemState?.set(name, value);
  }, [itemState, name, value]);

  return [value, setValue] as const;
};
