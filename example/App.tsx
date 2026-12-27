import "./index.css";
import { addDays, addHours, subDays, subHours } from "date-fns";
import { useState } from "react";
import {
  TimelineContextProvider,
  generateItems,
  generateRows,
  useTimeline,
} from "../src";
import type { Range } from "../src";
import { TimelineExample } from "./TimelineExample";
import React from "react";

const DEFAULT_RANGE_HOUR: Range = {
  start: subHours(new Date(), 5).getTime(),
  end: addHours(new Date(), 5).getTime(),
};
const ROWS = generateRows(4);
const ITEMS = generateItems(
  500,
  {
    start: subDays(new Date(), 17).getTime(),
    end: addDays(new Date(), 17).getTime(),
  },
  ROWS
);

function App() {
  const [range, setRange] = useState<Range>(DEFAULT_RANGE_HOUR);

  const [rows] = useState(ROWS);
  const [items] = useState(ITEMS);
  const timelineAttributes = useTimeline({
    range,
    setRange,
  });

  return (
    <TimelineContextProvider {...timelineAttributes}>
      <TimelineExample items={items} rows={rows} />
    </TimelineContextProvider>
  );
}

export default App;
