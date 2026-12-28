import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Virtuoso } from "react-virtuoso";

import "./lazyList.base.css";
import { lazyListMountedContext } from "./lazyListMountedContext";
import { type ItemState, LazyListItemProvider } from "./useLazyListState";
import { useScrollParent } from "./useScrollParent";

const DEFAULT_OVERSCAN_PIXELS = 200;

export interface LazyListProps {
  children: React.ReactNode;
  /** How many pixels beyond the visible area stay mounted, above and below. */
  overscan?: number;
}

const LazyList: React.FC<LazyListProps> = ({
  children,
  overscan = DEFAULT_OVERSCAN_PIXELS,
}) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const scrollParent = useScrollParent(container);
  const itemStates = useRef(new Map<React.Key, ItemState>());
  const items = useMemo(
    () => React.Children.toArray(children).filter(React.isValidElement),
    [children]
  );

  const isMountedRef = useRef(false);
  useLayoutEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // State lasts as long as its child is in the list, whether mounted or not.
  useEffect(() => {
    const keys = new Set<React.Key>(items.map((item, index) => item.key ?? index));
    for (const key of itemStates.current.keys()) {
      if (!keys.has(key)) itemStates.current.delete(key);
    }
  }, [items]);

  const getItemState = (key: React.Key): ItemState => {
    const itemState = itemStates.current.get(key) ?? new Map();
    itemStates.current.set(key, itemState);
    return itemState;
  };

  return (
    <lazyListMountedContext.Provider value={isMountedRef}>
      <div ref={setContainer} className="TlTimeline-lazyList">
        {scrollParent !== undefined && (
          <Virtuoso
            data={items}
            customScrollParent={scrollParent ?? undefined}
            useWindowScroll={!scrollParent}
            increaseViewportBy={overscan}
            computeItemKey={(index, item) => item.key ?? index}
            itemContent={(index, item) => (
              <LazyListItemProvider value={getItemState(item.key ?? index)}>
                <div className="TlTimeline-lazyListItem">{item}</div>
              </LazyListItemProvider>
            )}
          />
        )}
      </div>
    </lazyListMountedContext.Provider>
  );
};

export default LazyList;
