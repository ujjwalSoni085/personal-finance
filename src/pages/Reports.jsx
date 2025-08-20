import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import {
  selectTransactions,
  selectCategories,
} from "../store/transactionsSlice";

const TRANSACTION_TYPE = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
};

const Reports = () => {
  const transactions = useSelector(selectTransactions);
  const categories = useSelector(selectCategories);
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const todayStr = today.toISOString().split("T")[0];

  const [filters, setFilters] = useState({
    startDate: firstDayOfMonth,
    endDate: todayStr,
    category: "All",
    sortBy: "date", // new sort option
    sortOrder: "desc", // new sort order
  });

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const setDateRange = (period) => {
    const end = new Date();
    let start = new Date();
    if (period === "weekly") {
      start.setDate(end.getDate() - 7);
    } else if (period === "monthly") {
      start.setMonth(end.getMonth() - 1);
    } else if (period === "yearly") {
      start.setFullYear(end.getFullYear() - 1);
    }
    setFilters({
      ...filters,
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    });
  };

  const filteredTransactions = useMemo(() => {
    const filtered = transactions.filter((t) => {
      const transactionDate = new Date(t.date);
      const startDate = new Date(filters.startDate);
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999); // Include full end day

      const inDateRange =
        transactionDate >= startDate && transactionDate <= endDate;
      const inCategory =
        filters.category === "All" || t.category === filters.category;

      return inDateRange && inCategory;
    });

    // Sort transactions based on filters
    return filtered.sort((a, b) => {
      const multiplier = filters.sortOrder === "desc" ? -1 : 1;
      if (filters.sortBy === "date") {
        return multiplier * (new Date(a.date) - new Date(b.date));
      } else if (filters.sortBy === "amount") {
        return multiplier * (a.amount - b.amount);
      }
      return 0;
    });
  }, [transactions, filters]);

  const totalIncome = filteredTransactions
    .filter((t) => t.type === TRANSACTION_TYPE.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === TRANSACTION_TYPE.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Reports</h1>

      {/* Filters */}
      <div className="bg-gray-800 p-4 rounded-lg shadow-lg space-y-4 md:space-y-0 md:flex md:items-end md:space-x-4">
        <div>
          <label
            htmlFor="startDate"
            className="block text-sm font-medium text-gray-300"
          >
            Start Date
          </label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="endDate"
            className="block text-sm font-medium text-gray-300"
          >
            End Date
          </label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-300"
          >
            Category
          </label>
          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="All">All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="sortBy"
            className="block text-sm font-medium text-gray-300"
          >
            Sort By
          </label>
          <select
            name="sortBy"
            value={filters.sortBy}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="date">Date</option>
            <option value="amount">Amount</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="sortOrder"
            className="block text-sm font-medium text-gray-300"
          >
            Order
          </label>
          <select
            name="sortOrder"
            value={filters.sortOrder}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
        <div className="flex space-x-2 pt-4 md:pt-0">
          <button
            onClick={() => setDateRange("weekly")}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg text-sm"
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setDateRange("monthly")}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg text-sm"
          >
            Last Month
          </button>
          <button
            onClick={() => setDateRange("yearly")}
            className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg text-sm"
          >
            Last Year
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="bg-gray-800 p-4 rounded-lg">
          <h3 className="text-gray-400">Total Income</h3>
          <p className="text-2xl font-bold text-green-400">
            {formatCurrency(totalIncome)}
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg">
          <h3 className="text-gray-400">Total Expense</h3>
          <p className="text-2xl font-bold text-red-400">
            {formatCurrency(totalExpense)}
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg">
          <h3 className="text-gray-400">Net Balance</h3>
          <p className="text-2xl font-bold text-white">
            {formatCurrency(totalIncome - totalExpense)}
          </p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-gray-800 shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-gray-700">
                  <td className="px-5 py-4 border-b border-gray-700 text-sm">
                    {t.description}
                  </td>
                  <td className="px-5 py-4 border-b border-gray-700 text-sm">
                    {t.category}
                  </td>
                  <td className="px-5 py-4 border-b border-gray-700 text-sm">
                    {t.date}
                  </td>
                  <td
                    className={`px-5 py-4 border-b border-gray-700 text-sm font-semibold ${
                      t.type === "Income" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {formatCurrency(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* No Transactions */}
      {filteredTransactions.length === 0 && (
        <div className="text-center py-10 bg-gray-800 rounded-lg">
          <p className="text-gray-400">
            No transactions match the selected filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default Reports;
