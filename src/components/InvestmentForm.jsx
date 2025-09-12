import React, { useState, useEffect } from "react";
import { useData } from "../context/DataContext";

const InvestmentForm = ({ investment, onClose }) => {
  const { addInvestment, updateInvestment } = useData();
  const [formData, setFormData] = useState({
    type: "STOCK", // default type
    name: "",
    amountInvested: 0,
    currentValue: 0,
    // it return date in ["2025-09-09", "14:05:30.123Z"] format so we need only first part
    startDate: new Date().toISOString().split("T")[0],
    maturityDate: "",
  });

  useEffect(() => {
    if (investment) {
      setFormData({
        type: investment.type,
        name: investment.name,
        amountInvested: investment.amountInvested,
        currentValue: investment.currentValue,
        startDate: investment.startDate,
        maturityDate: investment.maturityDate || "",
      });
    }
  }, [investment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const isNumeric = ["amountInvested", "currentValue"].includes(name);
    setFormData({
      ...formData,
      [name]: isNumeric ? parseFloat(value) : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.amountInvested <= 0 || !formData.name) {
      alert("Please fill in a valid name and amount.");
      return;
    }
    // if before invesment exist then update else add new
    if (investment) {
      updateInvestment({ ...formData, id: investment.id });
    } else {
      addInvestment(formData);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300">Type</label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="STOCK">STOCK</option>
          <option value="BOND">BOND</option>
          <option value="FD">FD</option>
          <option value="MUTUAL_FUND">MUTUAL FUND</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300">
          Name (e.g.,cdsl,cams)
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300">
          Amount Invested
        </label>
        <input
          type="number"
          name="amountInvested"
          value={formData.amountInvested}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300">
          Current Value
        </label>
        <input
          type="number"
          name="currentValue"
          value={formData.currentValue}
          onChange={handleChange}
          min="0"
          step="0.01"
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300">
          Start Date
        </label>
        <input
          type="date"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      {(formData.type === "BOND" || formData.type === "FD") && (
        <div>
          <label className="block text-sm font-medium text-gray-300">
            Maturity Date
          </label>
          <input
            type="date"
            name="maturityDate"
            value={formData.maturityDate}
            onChange={handleChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      )}
      <div className="flex justify-end pt-4 space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          {investment ? "Update" : "Add"}
        </button>
      </div>
    </form>
  );
};

export default InvestmentForm;
