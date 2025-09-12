import React, { createContext, useState, useContext, useEffect } from "react";

export const DataContext = createContext();

export const DataProvider = ({ children }) => {// childeren ko apn ne waha se pass kiya ha 
  const [transactions, setTransactions] = useState(() => {
    const savedData = localStorage.getItem("financeDashboardState");
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      return parsedData.transactions || [];
    }
    return [];
  });

  const [investments, setInvestments] = useState(() => {
    const savedData = localStorage.getItem("financeDashboardState");
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      return parsedData.investments || [];
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(
      "financeDashboardState",
      JSON.stringify({ transactions, investments })
    );
  }, [transactions, investments]);

  const addTransaction = (transaction) => {
    setTransactions((prev) => [
      { ...transaction, id: crypto.randomUUID() },
      ...prev,
    ]);
  };

  const updateTransaction = (updatedTransaction) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTransaction.id ? updatedTransaction : t))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const addInvestment = (investment) => {
    setInvestments((prev) => [
      { ...investment, id: crypto.randomUUID() },
      ...prev,
    ]);
  };

  const updateInvestment = (updatedInvestment) => {
    setInvestments((prev) =>
      prev.map((i) => (i.id === updatedInvestment.id ? updatedInvestment : i))
    );
  };

  const deleteInvestment = (id) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id));
  };

  const value = {
    transactions,
    investments,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addInvestment,
    updateInvestment,
    deleteInvestment,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => useContext(DataContext);
