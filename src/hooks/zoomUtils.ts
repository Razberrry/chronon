import { hoursToMilliseconds } from "date-fns";
import type { ZoomLimits } from "../types";

export const isZoomGesture = (event: WheelEvent): boolean =>
	event.ctrlKey || event.metaKey;
export const isZoomInAttempt = (event: WheelEvent): boolean =>
	event.deltaY < 0;
export const isZoomOutAttempt = (event: WheelEvent): boolean =>
	event.deltaY > 0;
export type Direction = "rtl" | "ltr";

export const DEFAULT_ZOOM_LIMITS: ZoomLimits = {
	minRangeMilliseconds: hoursToMilliseconds(1),
	maxRangeMilliseconds: hoursToMilliseconds(24 * 7),
};

/** Whether the gesture would push a range further past a limit it is already beyond. */
export const isHitZoomLimitation = (
	event: WheelEvent,
	currentRangeSizeMilliseconds: number,
	/** Unused: zooming no longer depends on the direction. */
	_direction: CanvasDirection = "rtl",
	limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): boolean =>
	(isZoomInAttempt(event) &&
		currentRangeSizeMilliseconds < limits.minRangeMilliseconds) ||
	(isZoomOutAttempt(event) &&
		currentRangeSizeMilliseconds > limits.maxRangeMilliseconds);
