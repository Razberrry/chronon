import React from "react";
import clsx from "clsx";

import "./sidebar.base.css";
import type { RowDefinition, TimelineSidebarClasses } from "../../types";

export interface SidebarProps {
  row: RowDefinition;
  /** Shown instead of the row's id. */
  children?: React.ReactNode;
  classes?: TimelineSidebarClasses;
}

const Sidebar = ({ row, children, classes }: SidebarProps) => (
  <div className={clsx("TlTimeline-sidebar", classes?.sidebar)}>
    {children ?? row.id}
  </div>
);

export default Sidebar;
