import React, { useMemo, useState } from "react";
import { Virtuoso } from "react-virtuoso";

import "./lazyList.base.css";
import { findScrollParent } from "./findScrollParent";

const OVERSCAN_PIXELS = 200;

export interface LazyListProps {
  children: React.ReactNode;
}

const LazyList: React.FC<LazyListProps> = ({ children }) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const items = useMemo(
    () => React.Children.toArray(children).filter(React.isValidElement),
    [children]
  );
  const scrollParent = useMemo(() => findScrollParent(container), [container]);

  return (
    <div ref={setContainer} className="TlTimeline-lazyList">
      {container && (
        <Virtuoso
          data={items}
          customScrollParent={scrollParent ?? undefined}
          useWindowScroll={!scrollParent}
          increaseViewportBy={OVERSCAN_PIXELS}
          computeItemKey={(index, item) => item.key ?? index}
          itemContent={(_, item) => (
            <div className="TlTimeline-lazyListItem">{item}</div>
          )}
        />
      )}
    </div>
  );
};

export default LazyList;
