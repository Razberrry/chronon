import React from "react";
import clsx from "clsx";

import "./row.base.css";
import styles from "./row.module.css";

import { useTimelineContext } from "../../context/timelineContext";
import { useMeasuredElement } from "../../hooks/useMeasuredElement";
import type { RowProps } from "./row";

interface RowLayoutProps extends RowProps {
  scrollContainerRef?: React.Ref<HTMLDivElement>;
}

/** The structure shared by `Row` and `VirtualizedRow`. */
const RowLayout = React.forwardRef<HTMLDivElement, RowLayoutProps>(
  function RowLayout(
    {
      id,
      children,
      background,
      sidebar,
      classes,
      ignoreRefs = false,
      subrowHeight,
      scrollContainerRef,
    },
    ref
  ) {
    const { direction, registerSidebar, registerViewport, sidebarWidth } =
      useTimelineContext();

    const hasSidebar = !!sidebar;
    const viewportRef = useMeasuredElement(registerViewport, {
      preferred: !ignoreRefs,
    });
    // An empty sidebar takes its width from the measurement, so it can't be
    // what is measured.
    const sidebarRef = useMeasuredElement(registerSidebar, {
      enabled: hasSidebar,
      preferred: !ignoreRefs,
    });

    return (
      <div
        ref={ref}
        className={clsx("TlTimeline-rowWrapper", classes?.wrapper)}
        data-row-id={id}
      >
        <div
          ref={sidebarRef}
          className={clsx(
            "TlTimeline-rowSidebar",
            !hasSidebar && "TlTimeline-rowSidebarSpacer",
            classes?.sidebar
          )}
          style={
            hasSidebar
              ? undefined
              : ({
                  "--tl-row-sidebar-width": `${sidebarWidth}px`,
                  boxSizing: "border-box",
                } as React.CSSProperties)
          }
        >
          {hasSidebar ? sidebar : null}
        </div>

        <div
          ref={scrollContainerRef}
          className={clsx(
            "TlTimeline-rowContent",
            classes?.content ?? styles.rowContentDefaultHeight
          )}
        >
          <div
            ref={viewportRef}
            className="TlTimeline-rowContentInner"
            style={
              subrowHeight
                ? ({
                    "--tl-subrow-height": `${subrowHeight}px`,
                  } as React.CSSProperties)
                : undefined
            }
            dir={direction}
          >
            {background}
            {children}
          </div>
        </div>
      </div>
    );
  }
);

export default RowLayout;
