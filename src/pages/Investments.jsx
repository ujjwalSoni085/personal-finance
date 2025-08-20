import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectInvestments, deleteInvestment } from "../store/investmentsSlice";
import StatCard from "../components/StatCard"; // ✅ fixed
import InvestmentPieChart from "../components/InvestmentPieChart"; // ✅ fixed
import Modal from "../components/Modal"; // ✅ fixed
import InvestmentForm from "../components/InvestmentForm";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  BanknotesIcon,
  ChartBarIcon,
} from "@heroicons/react/24/solid";

const Investments = () => {
  const dispatch = useDispatch();
  const investments = useSelector(selectInvestments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState(null);

  const openAddModal = () => {
    setEditingInvestment(null);
    setIsModalOpen(true);
  };

  const openEditModal = (investment) => {
    setEditingInvestment(investment);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this investment?")) {
      dispatch(deleteInvestment(id));
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const totalInvested = investments.reduce(
    (sum, i) => sum + i.amountInvested,
    0
  );
  const totalCurrentValue = investments.reduce(
    (sum, i) => sum + i.currentValue,
    0
  );
  const totalReturns = totalCurrentValue - totalInvested;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Investments</h1>
        <button
          onClick={openAddModal}
          className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Investment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Invested"
          value={formatCurrency(totalInvested)}
          icon={<BanknotesIcon className="h-6 w-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Current Value"
          value={formatCurrency(totalCurrentValue)}
          icon={<ChartBarIcon className="h-6 w-6 text-white" />}
          color="bg-indigo-500"
        />
        <StatCard
          title="Total Returns"
          value={formatCurrency(totalReturns)}
          icon={
            <span
              className={`h-6 w-6 text-white font-bold text-lg ${
                totalReturns >= 0 ? "text-green-300" : "text-red-300"
              }`}
            >
              {totalReturns >= 0 ? "▲" : "▼"}
            </span>
          }
          color={totalReturns >= 0 ? "bg-green-500" : "bg-red-500"}
        />
      </div>

      <InvestmentPieChart />

      <div className="bg-gray-800 shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Invested
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Current Value
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Return
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-900 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {investments.map((i) => {
                const investmentReturn = i.currentValue - i.amountInvested;
                return (
                  <tr key={i.id} className="hover:bg-gray-700">
                    <td className="px-5 py-4 border-b border-gray-700 text-sm">
                      {i.name}
                    </td>
                    <td className="px-5 py-4 border-b border-gray-700 text-sm">
                      {i.type}
                    </td>
                    <td className="px-5 py-4 border-b border-gray-700 text-sm">
                      {formatCurrency(i.amountInvested)}
                    </td>
                    <td className="px-5 py-4 border-b border-gray-700 text-sm">
                      {formatCurrency(i.currentValue)}
                    </td>
                    <td
                      className={`px-5 py-4 border-b border-gray-700 text-sm font-semibold ${
                        investmentReturn >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatCurrency(investmentReturn)}
                    </td>
                    <td className="px-5 py-4 border-b border-gray-700 text-sm">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => openEditModal(i)}
                          className="text-indigo-400 hover:text-indigo-300"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(i.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {investments.length === 0 && (
        <div className="text-center py-10 bg-gray-800 rounded-lg">
          <p className="text-gray-400">
            No investments yet. Click 'Add Investment' to get started.
          </p>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingInvestment ? "Edit Investment" : "Add Investment"}
      >
        <InvestmentForm
          investment={editingInvestment}
          onClose={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Investments;
