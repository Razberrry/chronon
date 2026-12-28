import { useLayoutEffect } from "react";

import { useTimelineContext } from "../context/timelineContext";

const DRAG_THRESHOLD_PX = 3;

const isTextControl = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest("input, textarea, select") !== null);

type DragPhase = "idle" | "pressed" | "dragging";

interface PointerPanQueue {
  enqueuePanEnd: (
    sourceEvent: { clientX: number; clientY: number },
    deltaX: number,
    deltaY: number
  ) => void;
  flushPanEnd: () => void;
}

export const useTimelinePointerPan = ({
  enqueuePanEnd,
  flushPanEnd,
}: PointerPanQueue): void => {
  const { timelineElement } = useTimelineContext();

  useLayoutEffect(() => {
    if (!timelineElement) return;
    const element = timelineElement;

    let phase: DragPhase = "idle";
    let activePointerId: number | null = null;
    let pointerDownClientX = 0;
    let lastKnownClientX = 0;
    let suppressNextClick = false;

    const setDraggingStyles = (enabled: boolean): void => {
      element.style.cursor = enabled ? "grabbing" : "";
      element.style.userSelect = enabled ? "none" : "";
    };

    const isActivePointerEvent = (event: PointerEvent): boolean =>
      activePointerId === null || event.pointerId === activePointerId;

    const isMousePrimaryButtonDown = (event: PointerEvent): boolean =>
      event.pointerType !== "mouse" || (event.buttons & 1) !== 0;

    const detachWindowListeners = (): void => {
      window.removeEventListener("pointerup", handlePointerEndEvent, true);
      window.removeEventListener("pointercancel", handlePointerEndEvent, true);
      window.removeEventListener("pointermove", handlePointerMove, true);
      window.removeEventListener("mouseout", handleWindowMouseOut, true);
      window.removeEventListener("blur", handleWindowBlur);
    };

    const attachWindowListeners = (): void => {
      window.addEventListener("pointerup", handlePointerEndEvent, true);
      window.addEventListener("pointercancel", handlePointerEndEvent, true);
      window.addEventListener("pointermove", handlePointerMove, true);
      window.addEventListener("mouseout", handleWindowMouseOut, true);
      window.addEventListener("blur", handleWindowBlur);
    };

    const endPointerSession = (willClick = false): void => {
      if (phase === "idle") return;

      const wasDragging = phase === "dragging";
      phase = "idle";

      flushPanEnd();
      detachWindowListeners();

      if (activePointerId !== null) {
        try {
          element.releasePointerCapture?.(activePointerId);
        } catch {}
      }

      activePointerId = null;
      setDraggingStyles(false);

      suppressNextClick = wasDragging && willClick;
    };

    const endSessionIfMouseReleased = (event: PointerEvent): boolean => {
      if (phase === "idle") return false;
      if (!isActivePointerEvent(event)) return false;
      if (isMousePrimaryButtonDown(event)) return false;
      endPointerSession();
      return true;
    };

    function handlePointerDown(event: PointerEvent): void {
      // A touch drag has no click after it, so the flag could still be set.
      suppressNextClick = false;
      if (event.button !== 0) return;
      if (phase !== "idle") return;
      if (isTextControl(event.target)) return;

      phase = "pressed";
      activePointerId = event.pointerId;
      pointerDownClientX = event.clientX;
      lastKnownClientX = event.clientX;

      attachWindowListeners();
    }

    function handlePointerMove(event: PointerEvent): void {
      if (phase === "idle") return;
      if (!isActivePointerEvent(event)) return;
      if (endSessionIfMouseReleased(event)) return;

      const nextClientX = event.clientX;
      const deltaX = nextClientX - lastKnownClientX;

      if (phase === "pressed") {
        const movementFromPress = nextClientX - pointerDownClientX;
        if (Math.abs(movementFromPress) < DRAG_THRESHOLD_PX) {
          lastKnownClientX = nextClientX;
          return;
        }

        phase = "dragging";
        try {
          element.setPointerCapture?.(event.pointerId);
        } catch {
          // ignore
        }
        setDraggingStyles(true);
      }

      lastKnownClientX = nextClientX;
      enqueuePanEnd(event, -deltaX, 0);
      event.preventDefault();
    }

    function handlePointerEndEvent(event: PointerEvent): void {
      if (phase === "idle") return;
      if (!isActivePointerEvent(event)) return;
      // Also bubbles up from children, which doesn't end the drag.
      if (event.type === "lostpointercapture" && event.target !== element) return;
      endPointerSession(event.type === "pointerup");
    }

    function handleWindowMouseOut(event: MouseEvent): void {
      if (phase === "idle") return;
      if (event.relatedTarget !== null) return;
      endPointerSession();
    }

    function handleWindowBlur(): void {
      endPointerSession();
    }

    function handleClickCapture(event: MouseEvent): void {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      if (event.detail === 0) return;
      event.stopPropagation();
      event.preventDefault();
    }

    element.addEventListener("pointerdown", handlePointerDown, {
      passive: false,
    });
    element.addEventListener(
      "lostpointercapture",
      handlePointerEndEvent
    );
    element.addEventListener("click", handleClickCapture, true);

    return () => {
      endPointerSession();
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener(
        "lostpointercapture",
        handlePointerEndEvent
      );
      element.removeEventListener("click", handleClickCapture, true);
    };
  }, [timelineElement, enqueuePanEnd, flushPanEnd]);
};
