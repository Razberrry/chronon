import React, { useMemo, useRef, useState } from "react";
import { Virtuoso } from "react-virtuoso";

import "./lazyList.base.css";
import { findScrollParent } from "./findScrollParent";
import { LazyListItemProvider } from "./useLazyListState";

const DEFAULT_OVERSCAN_PIXELS = 200;

export interface LazyListProps {
  children: React.ReactNode;
  overscan?: number;
}

export const LazyList: React.FC<LazyListProps> = ({
  children,
  overscan = DEFAULT_OVERSCAN_PIXELS,
}) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const itemStates = useRef(new Map<React.Key, Map<string, unknown>>());
  const items = useMemo(
    () => React.Children.toArray(children).filter(React.isValidElement),
    [children]
  );
  const scrollParent = useMemo(() => findScrollParent(container), [container]);

  const getItemState = (key: React.Key) => {
    if (!itemStates.current.has(key)) itemStates.current.set(key, new Map());
    return itemStates.current.get(key)!;
  };

  return (
    <div ref={setContainer} className="TlTimeline-lazyList">
      {container && (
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
  );
};
