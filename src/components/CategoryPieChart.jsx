import React from "react";
import { useData } from "../context/DataContext";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "../utils/currencyFormatter";

const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff8042",
  "#0088fe",
  "#00c49f",
  "#ffbb28",
];

// Custom label component for showing category names inside the donut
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
  // Calculate the position for the label
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  // Only show labels for segments that are big enough (more than 5%)
  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-xs font-medium"
    >
      {name}
    </text>
  );
};

// Center legend component
const CenterLegend = ({ total }) => {
  return (
    <g>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        className="text-xl font-bold fill-white"
      >
        Total
      </text>
      <text
        x="50%"
        y="58%"
        textAnchor="middle"
        className="text-lg font-semibold fill-gray-300"
      >
        {formatCurrency(total)}
      </text>
    </g>
  );
};

const CategoryPieChart = () => {
  const {transactions} = useData();
  const expenseData = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((acc, t) => {
      const existing = acc.find((item) => item.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name: t.category, value: t.amount });
      }
      return acc;
    }, []);

  const total = expenseData.reduce((sum, item) => sum + item.value, 0);//ye kese hua 

  if (expenseData.length === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 flex items-center justify-center">
        <p className="text-gray-400">No expense data to display.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96">
      <h3 className="text-lg font-semibold mb-4 text-white">
        Expense by Category
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={expenseData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={CustomLabel}
            outerRadius={110}
            innerRadius={60}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {expenseData.map((entry, index) => (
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
          {/* Render the center legend */}
          <CenterLegend total={total} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
