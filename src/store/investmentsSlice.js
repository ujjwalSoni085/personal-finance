import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  investments: [],
  investmentTypes: [
    "Stocks",
    "Bonds",
    "Mutual Funds",
    "Real Estate",
    "Crypto",
    "Other",
  ],
};

const investmentsSlice = createSlice({
  name: "investments",
  initialState,
  reducers: {
    addInvestment: (state, action) => {
      state.investments.push(action.payload);
    },
    updateInvestment: (state, action) => {
      const index = state.investments.findIndex(
        (i) => i.id === action.payload.id
      );
      if (index !== -1) {
        state.investments[index] = action.payload;
      }
    },
    deleteInvestment: (state, action) => {
      state.investments = state.investments.filter(
        (i) => i.id !== action.payload
      );
    },
    addInvestmentType: (state, action) => {
      if (!state.investmentTypes.includes(action.payload)) {
        state.investmentTypes.push(action.payload);
      }
    },
  },
});

export const {
  addInvestment,
  updateInvestment,
  deleteInvestment,
  addInvestmentType,
} = investmentsSlice.actions;

export const selectInvestments = (state) =>
  [...state.investments.investments].sort(
    (a, b) => new Date(b.startDate) - new Date(a.startDate)
  );
export const selectInvestmentTypes = (state) =>
  state.investments.investmentTypes;

export default investmentsSlice.reducer;
