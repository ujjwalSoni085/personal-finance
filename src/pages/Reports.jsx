import React, { useState, useMemo } from "react";
import { useData } from "../context/DataContext";
import { formatCurrency } from "../utils/currencyFormatter";

const TRANSACTION_TYPE = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
};

const Reports = () => {
  const { transactions } = useData();

  //we took unique categories from transactions and put in array
  const categories = [...new Set(transactions.map((t) => t.category))];
  const today = new Date();

  //formatted our dates
  const todayStr = today.toISOString().split("T")[0];

  //find the first day of month
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  // created a state for filters with default values
  const [filters, setFilters] = useState({
    startDate: firstDayOfMonth,
    endDate: todayStr,
    category: "All",
    type: "All",
    sortBy: "date",
    sortOrder: "desc",
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    if (name === "category" && value !== "All") {
      setFilters((prev) => ({
        ...prev,
        category: value,
        type: "EXPENSE",
      }));
    } else if (name === "category" && value === "All") {
      setFilters((prev) => ({
        ...prev,
        category: value,
        type: prev.type, // keep current type
      }));
    } else {
      setFilters((prev) => ({ ...prev, [name]: value }));
    }
  };

  const filteredAndSortedTransactions = useMemo(() => {
    // First, apply all filters
    const filtered = transactions.filter((t) => {
      // Parse dates once for efficiency
      const transactionDate = new Date(t.date);
      const startDate = new Date(filters.startDate);
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999); // Include full end day horu minuetes and seconds and miliseconds

      // Check all filter conditions
      const inDateRange =
        transactionDate >= startDate && transactionDate <= endDate;
      const inCategory =
        filters.category === "All" || t.category === filters.category;
      const inType = filters.type === "All" || t.type === filters.type;

      return inDateRange && inCategory && inType;
    });

    // Then, sort the filtered results
    return [...filtered].sort((a, b) => {
      const multiplier = filters.sortOrder === "desc" ? -1 : 1;

      if (filters.sortBy === "date") {
        // For dates, parse them once for efficiency
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return multiplier * (dateA - dateB);
      }

      if (filters.sortBy === "amount") {
        // For amounts, ensure we're comparing numbers
        const amountA = Number(a.amount);
        const amountB = Number(b.amount);
        return multiplier * (amountA - amountB);
      }

      // Default to date sort if sortBy is invalid
      return (
        multiplier * (new Date(a.date).getTime() - new Date(b.date).getTime())
      );
    });
  }, [transactions, filters]);

  const filteredTransactions = filteredAndSortedTransactions;

  const totalIncome = filteredTransactions
    .filter((t) => t.type === TRANSACTION_TYPE.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === TRANSACTION_TYPE.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  // Category analysis
  const categoryAnalysis = useMemo(() => {
    const analysis = {};
    // Filter transactions based on the current filter type
    const transactionsToAnalyze = filteredTransactions.filter((t) =>
      filters.type === "All" ? true : t.type === filters.type
    );

    transactionsToAnalyze.forEach((t) => {
      if (!analysis[t.category]) {
        analysis[t.category] = {
          total: 0,
          count: 0,
          expenses: 0,
          income: 0,
        };
      }
      analysis[t.category].total += t.amount;
      analysis[t.category].count += 1;
      if (t.type === TRANSACTION_TYPE.EXPENSE) {
        analysis[t.category].expenses += t.amount;
      } else {
        analysis[t.category].income += t.amount;
      }
    });
    return analysis;
  }, [filteredTransactions, filters.type]);

  // Monthly comparison
  const monthlyComparison = useMemo(() => {
    const comparison = {};
    filteredTransactions.forEach((t) => {
      const date = new Date(t.date);

      const monthYear = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;//Formats it as "YYYY-MM" (e.g., "2025-09")

      if (!comparison[monthYear]) {
        comparison[monthYear] = {
          income: 0,
          expenses: 0,
        };
      }
      if (t.type === TRANSACTION_TYPE.INCOME) {
        comparison[monthYear].income += t.amount;
      } else {
        comparison[monthYear].expenses += t.amount;
      }
    });
    
    return comparison;
  }, [filteredTransactions]);

  const handleExport = () => {
    const csvContent = [
      ["Date", "Description", "Category", "Type", "Amount"],
      ...filteredTransactions.map((t) => [
        t.date,
        t.description,
        t.category,
        t.type,
        t.amount,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${filters.startDate}-to-${filters.endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Reports</h1>

      {/* Filters */}
      <div className="bg-gray-800 p-4 rounded-lg shadow-lg space-y-4 md:space-y-0 md:flex md:items-end md:justify-around md:space-x-4">
        <div className="w-52">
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
        <div className="w-52">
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
        <div className="w-52">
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
        <div className="w-52">
          <label
            htmlFor="type"
            className="block text-sm font-medium text-gray-300"
          >
            Type
          </label>
          <select
            name="type"
            value={filters.type}
            onChange={handleFilterChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="All">All</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </div>
        <div className="w-52">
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
        <div className="w-52">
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
                      t.type === "INCOME" ? "text-green-400" : "text-red-400"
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

      {/* Category Analysis */}
      {filteredTransactions.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Category Analysis</h2>
            <button
              onClick={handleExport}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg text-sm"
            >
              Export to CSV
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryAnalysis).map(([category, data]) => (
              <div key={category} className="bg-gray-700 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {category}
                </h3>
                <div className="space-y-1">
                  <p className="text-sm text-gray-300">
                    Total Transactions: {data.count}
                  </p>
                  {data.income > 0 && (
                    <p className="text-sm text-green-400">
                      Total Income: {formatCurrency(data.income)}
                    </p>
                  )}
                  {data.expenses > 0 && (
                    <p className="text-sm text-red-400">
                      Total Expenses: {formatCurrency(data.expenses)}
                    </p>
                  )}
                  <p className="text-sm text-white">
                    Net: {formatCurrency(data.income - data.expenses)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly Comparison */}
      {Object.keys(monthlyComparison).length > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-bold text-white mb-4">
            Monthly Comparison
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(monthlyComparison)
              .sort((a, b) => b[0].localeCompare(a[0]))
              .map(([month, data]) => (
                <div key={month} className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {new Date(month + "-01").toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <div className="space-y-1">
                    <p className="text-sm text-green-400">
                      Income: {formatCurrency(data.income)}
                    </p>
                    <p className="text-sm text-red-400">
                      Expenses: {formatCurrency(data.expenses)}
                    </p>
                    <p className="text-sm text-white">
                      Net: {formatCurrency(data.income - data.expenses)}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
