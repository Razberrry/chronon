import { minutesToMilliseconds } from "date-fns";
import { orderBy, last } from "es-toolkit/array";
import { range } from "es-toolkit/math";
import { GridLine, GridLineDefinition, Marker, MarkerDefinition } from "./timelineAxisTypes";

const isTimestampWithinVisibleRange = (
  timestampMilliseconds: number,
  visibleRangeStartMilliseconds: number,
  visibleRangeEndMilliseconds: number
): boolean =>
  timestampMilliseconds >= visibleRangeStartMilliseconds &&
  timestampMilliseconds <= visibleRangeEndMilliseconds;

type PositionWithDefinition = GridLine & { definition: GridLineDefinition };

const computePositions = (
  definitions: GridLineDefinition[],
  visibleRangeStartMilliseconds: number,
  visibleRangeEndMilliseconds: number,
  convertMillisecondsToPixels: (milliseconds: number) => number
): PositionWithDefinition[] => {
  const visibleRangeMilliseconds =
    visibleRangeEndMilliseconds - visibleRangeStartMilliseconds;

  if (
    !definitions?.length ||
    !Number.isFinite(visibleRangeMilliseconds) ||
    visibleRangeMilliseconds <= 0
  ) {
    return [];
  }

  const applicableDefinitions: GridLineDefinition[] = orderBy(
    definitions,
    ["value"],
    ["desc"]
  ).filter((definition: GridLineDefinition) => {
    const isWithinMax =
      definition.maxRangeSize == null ||
      visibleRangeMilliseconds < definition.maxRangeSize;
    const isWithinMin =
      definition.minRangeSize == null ||
      visibleRangeMilliseconds >= definition.minRangeSize;
    return isWithinMax && isWithinMin;
  });

  if (!applicableDefinitions.length) return [];

  const stepMilliseconds = last(applicableDefinitions)?.value;
  if (!stepMilliseconds || stepMilliseconds <= 0) return [];

  const timezoneOffsetMilliseconds = minutesToMilliseconds(
    new Date().getTimezoneOffset()
  );

  const alignedStartMilliseconds =
    Math.floor(
      (visibleRangeStartMilliseconds - timezoneOffsetMilliseconds) /
        stepMilliseconds
    ) *
      stepMilliseconds +
    timezoneOffsetMilliseconds;

  const timestamps = range(
    alignedStartMilliseconds,
    visibleRangeEndMilliseconds + stepMilliseconds,
    stepMilliseconds
  );

  return timestamps.reduce<PositionWithDefinition[]>((positions, timestamp) => {
    if (
      !isTimestampWithinVisibleRange(
        timestamp,
        visibleRangeStartMilliseconds,
        visibleRangeEndMilliseconds
      )
    ) {
      return positions;
    }

    const activeDefinition = applicableDefinitions.find(
      (definition: GridLineDefinition) =>
        (timestamp - timezoneOffsetMilliseconds) % definition.value === 0
    );

    if (activeDefinition) {
      positions.push({
        sideDelta: convertMillisecondsToPixels(
          timestamp - visibleRangeStartMilliseconds
        ),
        date: new Date(timestamp),
        definition: activeDefinition,
      });
    }

    return positions;
  }, []);
};

export const computeGridLines = (
  definitions: GridLineDefinition[],
  visibleRangeStartMilliseconds: number,
  visibleRangeEndMilliseconds: number,
  convertMillisecondsToPixels: (milliseconds: number) => number
): GridLine[] =>
  computePositions(definitions, visibleRangeStartMilliseconds, visibleRangeEndMilliseconds, convertMillisecondsToPixels)
    .map(({ sideDelta, date }) => ({ sideDelta, date }));

export const computeMarkers = (
  markerDefinitions: MarkerDefinition[],
  visibleRangeStartMilliseconds: number,
  visibleRangeEndMilliseconds: number,
  convertMillisecondsToPixels: (milliseconds: number) => number
): Marker[] =>
  computePositions(markerDefinitions, visibleRangeStartMilliseconds, visibleRangeEndMilliseconds, convertMillisecondsToPixels)
    .filter(({ definition }) => (definition as MarkerDefinition).render != null)
    .map(({ sideDelta, date, definition }) => ({
      sideDelta,
      date,
      render: (definition as MarkerDefinition).render,
    }));
