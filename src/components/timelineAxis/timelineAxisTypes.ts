import React from "react";

export type MarkerRenderer = (time: Date) => React.ReactNode;

export interface BasicLabelDefinition {
  maxRangeSize?: number;
  minRangeSize?: number;
}

export interface GridLineDefinition extends BasicLabelDefinition {
  value: number;
}

export interface MarkerDefinition extends GridLineDefinition {
  render: MarkerRenderer;
}

export interface GridLine {
  sideDelta: number;
  date: Date;
}

export interface Marker extends GridLine {
  render: MarkerRenderer;
}
