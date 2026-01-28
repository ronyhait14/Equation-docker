"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface QuarterlyRevenueData {
  period: string;
  revenue: number;
}

export function QuarterlyRevenueChart({
  data,
}: {
  data: QuarterlyRevenueData[];
}) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No quarterly revenue data available</p>
      </div>
    );
  }

  // Show last 8 quarters (or all if less than 8)
  const lastEightQuarters = data.slice(-8);

  // Format revenue for display (convert to billions)
  const formattedData = lastEightQuarters.map((item) => ({
    ...item,
    displayRevenue: item.revenue / 1e9,
  }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="period"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 12 }}
            tickFormatter={(value: number) => `$${value.toFixed(0)}B`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [`$${value.toFixed(2)}B`, "Revenue"]}
            labelStyle={{ color: "#1f2937" }}
          />
          <Bar
            dataKey="displayRevenue"
            fill="#3b82f6"
            radius={[8, 8, 0, 0]}
            isAnimationActive={true}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
