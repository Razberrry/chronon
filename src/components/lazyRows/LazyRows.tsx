import React, { useMemo, useState } from "react";
import { Virtuoso } from "react-virtuoso";

import "./lazyRows.base.css";
import { findScrollParent } from "./findScrollParent";

const OVERSCAN_PIXELS = 200;

export interface LazyRowsProps {
  children: React.ReactNode;
}

export const LazyRows: React.FC<LazyRowsProps> = ({ children }) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const rows = useMemo(
    () => React.Children.toArray(children).filter(React.isValidElement),
    [children]
  );
  const scrollParent = useMemo(() => findScrollParent(container), [container]);

  return (
    <div ref={setContainer} className="TlTimeline-lazyRows">
      {container && (
        <Virtuoso
          data={rows}
          customScrollParent={scrollParent ?? undefined}
          useWindowScroll={!scrollParent}
          increaseViewportBy={OVERSCAN_PIXELS}
          computeItemKey={(index, row) => row.key ?? index}
          itemContent={(_, row) => (
            <div className="TlTimeline-lazyRowsItem">{row}</div>
          )}
        />
      )}
    </div>
  );
};
