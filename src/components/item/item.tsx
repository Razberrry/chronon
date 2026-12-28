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

// Separate from the content, so it doesn't replace the user's padding.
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

  const isCutOff = paddingStartPixels > 0 || paddingEndPixels > 0;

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
      <div
        className="TlTimeline-itemOffset"
        style={isCutOff ? { ...OFFSET_STYLE, overflow: "hidden" } : OFFSET_STYLE}
      >
        <div className={clsx("TlTimeline-itemContent", classes?.content)}>
          {children}
        </div>
      </div>
    </div>
  );
});

export default Item;
