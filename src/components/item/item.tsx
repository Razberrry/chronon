import React from "react";
import clsx from "clsx";

import "./item.base.css";
import type { Span, TimelineItemClasses } from "../../types";
import { useItem } from "./useItem";

export interface ItemProps {
  id?: string;
  span: Span;
  children?: React.ReactNode;
  classes?: TimelineItemClasses;
  style?: React.CSSProperties;
}

// Keeps content inside the visible range. On its own element and inline so that
// user padding is added to it instead of replacing it.
const OFFSET_STYLE: React.CSSProperties = {
  boxSizing: "border-box",
  paddingInlineStart: "var(--tl-item-pad-start, 0px)",
  paddingInlineEnd: "var(--tl-item-pad-end, 0px)",
};

const Item = React.forwardRef<HTMLDivElement, ItemProps>(function Item(
  { span, children, classes, style },
  ref
) {
  const {
    insetStartPixels,
    insetEndPixels,
    widthPixels,
    paddingStartPixels,
    paddingEndPixels,
  } = useItem({ span });

  const itemStyle = {
    "--tl-item-width": `${widthPixels}px`,
    "--tl-item-inset-start": `${insetStartPixels}px`,
    "--tl-item-inset-end": `${insetEndPixels}px`,
    "--tl-item-pad-start": `${paddingStartPixels}px`,
    "--tl-item-pad-end": `${paddingEndPixels}px`,
    position: "absolute",
    boxSizing: "border-box",
  } as React.CSSProperties;

  const combinedStyle = style ? { ...itemStyle, ...style } : itemStyle;

  return (
    <div
      ref={ref}
      className={clsx("TlTimeline-item", classes?.item)}
      style={combinedStyle}
    >
      <div className="TlTimeline-itemOffset" style={OFFSET_STYLE}>
        <div className={clsx("TlTimeline-itemContent", classes?.content)}>
          {children}
        </div>
      </div>
    </div>
  );
});

export default Item;
