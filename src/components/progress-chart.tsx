"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function ProgressChart({
  data,
  unit,
  empty = "Log this lift a couple of times to see a chart.",
}: {
  data: { date: string; value: number }[];
  unit: string;
  empty?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);

  const points = data.map((point) => ({
    ...point,
    label: format(parseISO(point.date), "MMM d"),
  }));

  if (points.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-line text-sm text-mute">
        {empty}
      </div>
    );
  }

  if (!ready) {
    return <div className="h-56 rounded-3xl border border-line bg-ink-800" />;
  }

  return (
    <div className="h-56 rounded-3xl border border-line bg-ink-800 p-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#232734" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#8b90a0", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#8b90a0", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={{
              background: "#12141a",
              border: "1px solid #2a2e3a",
              borderRadius: 16,
            }}
            labelStyle={{ color: "#f4f4f5" }}
            formatter={(value) => [`${value} ${unit}`, ""]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#d4ff4a"
            strokeWidth={3}
            dot={{ r: 4, fill: "#d4ff4a", strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
