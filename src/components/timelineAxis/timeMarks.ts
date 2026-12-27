const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
// Larger than any clock change, so no mark near the edges is missed.
const CLOCK_CHANGE_MARGIN = 3 * 60 * MINUTE;

const offsetAt = (timestamp: number) =>
  new Date(timestamp).getTimezoneOffset() * MINUTE;

/**
 * The instants at which local clocks show `wallTime` (local time encoded as if
 * it were UTC). When clocks go back there are two; when they go forward the
 * time may not exist. Steps of a day or more always get exactly one.
 */
const toInstants = (wallTime: number, step: number): number[] => {
  const offsets = [...new Set([offsetAt(wallTime - DAY), offsetAt(wallTime + DAY)])];
  const instants = offsets
    .filter((offset) => offsetAt(wallTime + offset) === offset)
    .map((offset) => wallTime + offset)
    .sort((a, b) => a - b);

  if (step < DAY) return instants;
  return [instants[0] ?? wallTime + offsets[0]];
};

/** Every multiple of `step` on the local clock, within the range. */
export const getLocalTimeMarks = (
  step: number,
  rangeStart: number,
  rangeEnd: number
): number[] => {
  if (!Number.isFinite(step) || step <= 0) return [];

  const firstWallTime = rangeStart - offsetAt(rangeStart) - CLOCK_CHANGE_MARGIN;
  const lastWallTime = rangeEnd - offsetAt(rangeEnd) + CLOCK_CHANGE_MARGIN;
  const marks: number[] = [];

  for (
    let index = Math.ceil(firstWallTime / step);
    index * step <= lastWallTime;
    index++
  ) {
    for (const instant of toInstants(index * step, step)) {
      const timestamp = Math.round(instant);
      if (timestamp >= rangeStart && timestamp <= rangeEnd) marks.push(timestamp);
    }
  }

  return marks;
};
