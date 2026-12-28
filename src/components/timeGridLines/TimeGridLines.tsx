import React, { useMemo } from "react";
import "./timeGridLines.base.css";
import { useTimelineContext } from "../../context/timelineContext";
import { computeGridLines } from "../timelineAxis/timelineAxisHelpers";
import type { GridLineDefinition } from "../timelineAxis/timelineAxisTypes";

export interface TimeGridLinesProps {
  gridLineDefinitions: GridLineDefinition[];
}

const TimeGridLines: React.FC<TimeGridLinesProps> = ({ gridLineDefinitions }) => {
  const { range, direction, spanToPixels } = useTimelineContext();
  const side: "left" | "right" = direction === "rtl" ? "right" : "left";

  const gridLines = useMemo(
    () => computeGridLines(gridLineDefinitions, range.start, range.end, spanToPixels),
    [gridLineDefinitions, range.start, range.end, spanToPixels]
  );

  return (
    <>
      {gridLines.map((line) => (
        <div
          key={line.date.getTime()}
          className={`TlTimeline-gridLine TlTimeline-gridLine--${side}`}
          style={{
            "--tl-grid-line-side-delta": `${line.sideDelta}px`,
          } as React.CSSProperties}
        />
      ))}
    </>
  );
};

export default TimeGridLines;
