import type {
  Dispatch,
  MutableRefObject,
  SetStateAction,
} from "react";

import type { Range } from ".";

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

export type RegisterElement = (
  element: HTMLElement,
  preferred?: boolean
) => (keepWidth?: boolean) => void;

export interface TimelineGeometry {
  timelineRef: MutableRefObject<HTMLElement | null>;
  timelineElement: HTMLElement | null;
  setTimelineRef: (element: HTMLElement | null) => void;
  viewportRef: MutableRefObject<HTMLElement | null>;
  setViewportRef: (element: HTMLElement | null) => void;
  registerViewport: RegisterElement;
  sidebarRef: MutableRefObject<HTMLElement | null>;
  setSidebarRef: (element: HTMLElement | null) => void;
  registerSidebar: RegisterElement;
  sidebarWidth: number;
  direction: CanvasDirection;
  setDirection: (direction: CanvasDirection) => void;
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
  zoomLimits: ZoomLimits;
}

export interface TimelineContext
  extends Omit<TimelineGeometry, "directionSign">,
    Omit<TimelineConversions, "getSpanFromScreenXForRange"> {
  range: Range;
  onPanEnd: OnPanEnd;
  setRange: SetRange;
  zoomLimits: ZoomLimits;
}

export interface UseTimelineProps {
  range: Range;
  setRange: SetRange;
  zoomLimits?: ZoomLimitsConfig;
}
