import React from "react";
import { useSelector } from "react-redux";
import { selectInvestments } from "../store/investmentsSlice";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#0088fe",
  "#00c49f",
  "#ffbb28",
  "#ff8042",
  "#8884d8",
  "#82ca9d",
];

const InvestmentPieChart = () => {
  const investments = useSelector(selectInvestments);
  const investmentData = investments.reduce((acc, inv) => {
    const existing = acc.find((item) => item.name === inv.type);
    if (existing) {
      existing.value += inv.currentValue;
    } else {
      acc.push({ name: inv.type, value: inv.currentValue });
    }
    return acc;
  }, []);

  if (investmentData.length === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 flex items-center justify-center">
        <p className="text-gray-400">No investment data to display.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96">
      <h3 className="text-lg font-semibold mb-4 text-white">
        Investment Distribution
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={investmentData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={110}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {investmentData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "#374151",
              border: "none",
              borderRadius: "0.5rem",
            }}
            itemStyle={{ color: "#d1d5db" }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default InvestmentPieChart;
