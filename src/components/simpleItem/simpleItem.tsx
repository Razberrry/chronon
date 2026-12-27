import React from "react";
import clsx from "clsx";

import "./simpleItem.base.css";
import type { Span, TimelineItemClasses } from "../../types";
import { useSimpleItem } from "./useSimpleItem";

export interface ItemProps {
  id?: string;
  span: Span;
  children?: React.ReactNode;
  classes?: Omit<TimelineItemClasses, "content"> & {
    /** @deprecated SimpleItem has no content element; this does nothing. */
    content?: string;
  };
  style?: React.CSSProperties;
}

const SimpleItem: React.FC<ItemProps> = ({
  span,
  children,
  classes,
  style,
}) => {
  const { insetStartPixels, insetEndPixels, widthPixels } = useSimpleItem({
    span,
  });

  const itemStyle = {
    "--tl-item-width": `${widthPixels}px`,
    "--tl-item-inset-start": `${insetStartPixels}px`,
    "--tl-item-inset-end": `${insetEndPixels}px`,
    position: "absolute",
    boxSizing: "border-box",
  } as React.CSSProperties;

  const combinedStyle = style ? { ...itemStyle, ...style } : itemStyle;

  return (
    <div
      className={clsx("TlTimeline-simple-item", classes?.item)}
      style={combinedStyle}
    >
      {children}
    </div>
  );
};

export default SimpleItem;
