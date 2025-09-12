import React from "react";
import { useData } from "../context/DataContext";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "../utils/currencyFormatter";

const COLORS = [
  "#0088fe", // bright blue for stocks
  "#00c49f", // teal for mutual funds
  "#ffbb28", // yellow for bonds
  "#ff8042", // orange for FDs
  "#8884d8", // purple
  "#82ca9d", // green
];

// Custom label component for showing investment type and value inside the donut
const CustomLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
  name,
  value,
}) => {
  const RADIAN = Math.PI / 180;
  // Calculate the position for the text in the middle of the segment
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  // Only show labels for segments that are big enough (more than 5%)
  if (percent < 0.05) return null;

  // Format the display name to be more readable
  const displayName = name
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");

  return (
    <g>
      <text
        x={x}
        y={y - 8}
        fill="white"
        textAnchor="middle"
        dominantBaseline="bottom"
        className="text-xs font-medium"
      >
        {displayName}
      </text>
      <text
        x={x}
        y={y + 8}
        fill="white"
        textAnchor="middle"
        dominantBaseline="top"
        className="text-xs font-medium"
      >
        {formatCurrency(value)}
      </text>
    </g>
  );
};

// Center legend component to show total portfolio value
const CenterLegend = ({ total }) => {
  return (
    <g>
      <text
        x="50%"
        y="45%"
        textAnchor="middle"
        className="text-xl font-bold fill-white"
      >
        Total Portfolio
      </text>
      <text
        x="50%"
        y="55%"
        textAnchor="middle"
        className="text-lg font-semibold fill-gray-300"
      >
        {formatCurrency(total)}
      </text>
    </g>
  );
};

const InvestmentPieChart = () => {
  const { investments } = useData();
  const investmentData = investments.reduce((acc, inv) => {
    const existing = acc.find((item) => item.name === inv.type);
    if (existing) {
      existing.value += inv.currentValue;
    } else {
      acc.push({ name: inv.type, value: inv.currentValue });
    }
    return acc;
  }, []);

  // Calculate total portfolio value
  const totalPortfolio = investmentData.reduce(
    (sum, item) => sum + item.value,
    0
  );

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
            label={CustomLabel}
            outerRadius={110}
            innerRadius={70}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
            paddingAngle={2}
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
            formatter={(value) => formatCurrency(value)}
            itemStyle={{ color: "#d1d5db" }}
          />
          {/* Render the center legend with total portfolio value */}
          <CenterLegend total={totalPortfolio} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default InvestmentPieChart;
