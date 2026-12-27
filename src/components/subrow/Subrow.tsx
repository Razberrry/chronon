import React from "react";
import clsx from "clsx";

import "./subrow.base.css";
import type { TimelineSubrowClasses } from "../../types";

export interface SubrowProps {
  children: React.ReactNode;
  classes?: TimelineSubrowClasses;
}

const Subrow = React.forwardRef<HTMLDivElement, SubrowProps>(function Subrow(
  { children, classes },
  ref
) {
  return (
    <div ref={ref} className={clsx("TlTimeline-subrow", classes?.subrow)}>
      {children}
    </div>
  );
});

export default Subrow;
