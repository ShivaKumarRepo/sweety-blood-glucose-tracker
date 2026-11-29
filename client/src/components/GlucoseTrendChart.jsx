import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getTimeSlotLabel } from "../utils/readingUtils";

export default function GlucoseTrendChart({ readings = [] }) {
  if (!readings.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        No readings available for this date.
      </div>
    );
  }

  const data = readings.map((reading) => ({
    slot: getTimeSlotLabel(reading.timeSlot),
    value: reading.value,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 10,
            right: 20,
            left: 0,
            bottom: 10,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          <XAxis dataKey="slot" tick={{ fontSize: 12 }} />

          <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12 }} />

          <Tooltip formatter={(value) => [`${value} mg/dl`, "Glucose"]} />

          <Line
            type="monotone"
            dataKey="value"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{
              r: 5,
              fill: "#2563eb",
            }}
            activeDot={{
              r: 7,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
