import React from "react";

import type { RowDefinition, TimelineRowClasses } from "../../types";
import RowLayout from "./RowLayout";

export interface RowProps extends Omit<RowDefinition, "id"> {
  id?: RowDefinition["id"];
  children: React.ReactNode;
  /** Drawn behind the subrows at the row's full height, such as grid lines. */
  background?: React.ReactNode;
  sidebar?: React.ReactNode;
  classes?: TimelineRowClasses;
  /** Measure this row only if there is no other row to measure. */
  ignoreRefs?: boolean;
}

const Row = React.forwardRef<HTMLDivElement, RowProps>(function Row(
  props,
  ref
) {
  return <RowLayout {...props} ref={ref} />;
});

export default Row;
