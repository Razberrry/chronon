import {
  createContext,
  type SetStateAction,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

interface StoredValue {
  value: unknown;
  listeners: Set<() => void>;
}

export type ItemState = Map<string, StoredValue>;

export const lazyListItemContext = createContext<ItemState | null>(null);

export const LazyListItemProvider = lazyListItemContext.Provider;

const resolve = <Value>(next: unknown, ...args: Value[]): Value =>
  typeof next === "function" ? next(...args) : (next as Value);

export const useLazyListState = <Value>(
  initialValue: Value | (() => Value),
  name = "state"
) => {
  const [ownState] = useState<ItemState>(() => new Map());
  const itemState = useContext(lazyListItemContext) ?? ownState;

  const stored = itemState.get(name) ?? {
    value: resolve<Value>(initialValue),
    listeners: new Set(),
  };
  itemState.set(name, stored);

  const subscribe = useCallback(
    (listener: () => void) => {
      stored.listeners.add(listener);
      return () => {
        stored.listeners.delete(listener);
      };
    },
    [stored]
  );
  const getValue = () => stored.value as Value;
  const value = useSyncExternalStore(subscribe, getValue, getValue);

  const setValue = useCallback(
    (next: SetStateAction<Value>) => {
      stored.value = resolve(next, stored.value as Value);
      for (const listener of stored.listeners) listener();
    },
    [stored]
  );

  return [value, setValue] as const;
};
