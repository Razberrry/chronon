import type { GridLine, GridLineDefinition, Marker, MarkerDefinition } from "./timelineAxisTypes";
import { getLocalTimeMarks } from "./timeMarks";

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

  const applicableDefinitions = definitions
    .filter(
      ({ minRangeSize, maxRangeSize }) =>
        (maxRangeSize == null || visibleRangeMilliseconds < maxRangeSize) &&
        (minRangeSize == null || visibleRangeMilliseconds >= minRangeSize)
    )
    .sort((a, b) => b.value - a.value);

  // Where definitions coincide, the one with the largest step wins.
  const definitionByTimestamp = new Map<number, GridLineDefinition>();
  for (const definition of applicableDefinitions) {
    for (const timestamp of getLocalTimeMarks(
      definition.value,
      visibleRangeStartMilliseconds,
      visibleRangeEndMilliseconds
    )) {
      if (!definitionByTimestamp.has(timestamp)) {
        definitionByTimestamp.set(timestamp, definition);
      }
    }
  }

  return [...definitionByTimestamp]
    .sort(([a], [b]) => a - b)
    .map(([timestamp, definition]) => ({
      sideDelta: convertMillisecondsToPixels(
        timestamp - visibleRangeStartMilliseconds
      ),
      date: new Date(timestamp),
      definition,
    }));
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
