import type {
  Dispatch,
  MutableRefObject,
  SetStateAction,
} from "react";

import { Range } from ".";

export interface PanEndEvent {
  clientX?: number;
  clientY?: number;
  deltaX: number;
  deltaY: number;
}

export type GetSpanFromScreenX = (screenX: number) => number;
export type GetSpanFromScreenXForRange = (
  screenX: number,
  range: Range
) => number;
export type GetDeltaXFromScreenX = (screenX: number) => number;

export type OnPanEnd = (event: PanEndEvent) => void;
export type SetRange = Dispatch<SetStateAction<Range>>;

export type PixelsToSpan = (pixels: number, range?: Range) => number;
export type SpanToPixels = (span: number, range?: Range) => number;

export interface ZoomLimits {
  minRangeMilliseconds: number;
  maxRangeMilliseconds: number;
}

export type ZoomLimitsConfig = Partial<ZoomLimits>;

export type RegisterElement = (element: HTMLElement) => () => void;

export interface TimelineGeometry {
  timelineRef: MutableRefObject<HTMLElement | null>;
  setTimelineRef: (element: HTMLElement | null) => void;
  viewportRef: MutableRefObject<HTMLElement | null>;
  setViewportRef: (element: HTMLElement | null) => void;
  registerViewport: RegisterElement;
  sidebarRef: MutableRefObject<HTMLElement | null>;
  setSidebarRef: (element: HTMLElement | null) => void;
  registerSidebar: RegisterElement;
  sidebarWidth: number;
  direction: CanvasDirection;
  directionSign: number;
  viewportWidth: number;
}

export interface TimelineConversions {
  spanToPixels: SpanToPixels;
  pixelsToSpan: PixelsToSpan;
  getDeltaXFromScreenX: GetDeltaXFromScreenX;
  getSpanFromScreenX: GetSpanFromScreenX;
  getSpanFromScreenXForRange: GetSpanFromScreenXForRange;
}

export interface TimelinePanOptions {
  directionSign: number;
  pixelsToSpan: PixelsToSpan;
  getSpanFromScreenXForRange: GetSpanFromScreenXForRange;
  setRange: SetRange;
  viewportWidth: number;
  zoomLimits: ZoomLimits;
}

export interface TimelineContext {
  range: Range;
  direction: CanvasDirection;
  timelineRef: MutableRefObject<HTMLElement | null>;
  setTimelineRef: (element: HTMLElement | null) => void;
  viewportRef: MutableRefObject<HTMLElement | null>;
  setViewportRef: (element: HTMLElement | null) => void;
  registerViewport: RegisterElement;
  viewportWidth: number;
  sidebarWidth: number;
  sidebarRef: MutableRefObject<HTMLElement | null>;
  setSidebarRef: (element: HTMLElement | null) => void;
  registerSidebar: RegisterElement;
  spanToPixels: SpanToPixels;
  pixelsToSpan: PixelsToSpan;
  getSpanFromScreenX: GetSpanFromScreenX;
  getDeltaXFromScreenX: GetDeltaXFromScreenX;
  onPanEnd: OnPanEnd;
  setRange: SetRange;
  zoomLimits: ZoomLimits;
}

export interface UseTimelineProps {
  range: Range;
  setRange: SetRange;
  zoomLimits?: ZoomLimitsConfig;
}
