import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  transactions: [],
  categories: [
    "Food",
    "Transport",
    "Entertainment",
    "Bills",
    "Shopping",
    "Healthcare",
    "Other",
  ],
};

const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    addTransaction: (state, action) => {
      state.transactions.push(action.payload);
    },
    updateTransaction: (state, action) => {
      const index = state.transactions.findIndex(
        (t) => t.id === action.payload.id
      );
      if (index !== -1) {
        state.transactions[index] = action.payload;
      }
    },
    deleteTransaction: (state, action) => {
      state.transactions = state.transactions.filter(
        (t) => t.id !== action.payload
      );
    },
    addCategory: (state, action) => {
      if (!state.categories.includes(action.payload)) {
        state.categories.push(action.payload);
      }
    },
  },
});

export const {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  addCategory,
} = transactionsSlice.actions;

export const selectTransactions = (state) =>
  [...state.transactions.transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
export const selectCategories = (state) => state.transactions.categories;

export default transactionsSlice.reducer;
