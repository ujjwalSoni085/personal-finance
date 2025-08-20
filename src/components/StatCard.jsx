import React from "react";

const StatCard = ({ title, value, icon, color }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex items-center">
      <div className={`p-3 rounded-full mr-4 ${color}`}>{icon}</div>
      <div>
        <p className="text-sm font-medium text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
