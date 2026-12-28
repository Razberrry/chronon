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

export const isHitZoomLimitation = (
	event: WheelEvent,
	currentRangeSizeMilliseconds: number,
	_direction: CanvasDirection = "rtl",
	limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): boolean =>
	(isZoomInAttempt(event) &&
		currentRangeSizeMilliseconds < limits.minRangeMilliseconds) ||
	(isZoomOutAttempt(event) &&
		currentRangeSizeMilliseconds > limits.maxRangeMilliseconds);
