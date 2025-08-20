import React from "react";
import { useSelector } from "react-redux";
import { selectTransactions } from "../store/transactionsSlice";
import { selectInvestments } from "../store/investmentsSlice";
import StatCard from "../components/StatCard";
import CategoryPieChart from "../components/CategoryPieChart";
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ScaleIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";

const Dashboard = () => {
  const transactions = useSelector(selectTransactions);
  const investments = useSelector(selectInvestments);

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const totalInvestment = investments.reduce(
    (sum, i) => sum + i.currentValue,
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Balance"
          value={formatCurrency(balance)}
          icon={<ScaleIcon className="h-6 w-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(totalIncome)}
          icon={<ArrowTrendingUpIcon className="h-6 w-6 text-white" />}
          color="bg-green-500"
        />
        <StatCard
          title="Total Expense"
          value={formatCurrency(totalExpense)}
          icon={<ArrowTrendingDownIcon className="h-6 w-6 text-white" />}
          color="bg-red-500"
        />
        <StatCard
          title="Total Investments"
          value={formatCurrency(totalInvestment)}
          icon={<BanknotesIcon className="h-6 w-6 text-white" />}
          color="bg-indigo-500"
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <CategoryPieChart transactions={transactions} />
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-4 text-white">
            Recent Transactions
          </h3>
          {transactions.slice(0, 5).map((t) => (
            <div
              key={t.id}
              className="w-full flex justify-between items-center py-2 border-b border-gray-700 last:border-b-0"
            >
              <div>
                <p className="font-medium text-white">{t.description}</p>
                <p className="text-sm text-gray-400">{t.category}</p>
              </div>
              <p
                className={`font-semibold ${
                  t.type === "INCOME" ? "text-green-400" : "text-red-400"
                }`}
              >
                {t.type === "INCOME" ? "+" : "-"}
                {formatCurrency(t.amount)}
              </p>
            </div>
          ))}
          {transactions.length === 0 && (
            <p className="text-gray-400">No recent transactions.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
