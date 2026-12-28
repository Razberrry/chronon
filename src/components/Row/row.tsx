import React from "react";

import type { RowDefinition, TimelineRowClasses } from "../../types";
import RowLayout from "./RowLayout";

export interface RowProps extends Omit<RowDefinition, "id"> {
  id?: RowDefinition["id"];
  children: React.ReactNode;
  background?: React.ReactNode;
  sidebar?: React.ReactNode;
  classes?: TimelineRowClasses;
  ignoreRefs?: boolean;
}

const Row = React.forwardRef<HTMLDivElement, RowProps>(function Row(
  props,
  ref
) {
  return <RowLayout {...props} ref={ref} />;
});

export default Row;
