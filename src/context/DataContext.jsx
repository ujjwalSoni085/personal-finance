import React, { createContext, useReducer, useContext, useEffect } from 'react';

const initialState = {
  transactions: [],
  investments: [],
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case 'ADD_INVESTMENT':
      return { ...state, investments: [action.payload, ...state.investments] };
    case 'UPDATE_INVESTMENT':
      return {
        ...state,
        investments: state.investments.map((i) =>
          i.id === action.payload.id ? action.payload : i
        ),
      };
    case 'DELETE_INVESTMENT':
      return {
        ...state,
        investments: state.investments.filter((i) => i.id !== action.payload),
      };
    default:
      return state;
  }
};

export const DataContext = createContext({
  state: initialState,
  dispatch: () => null,
});

export const DataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem('financeDashboardState');
      if (storedState) {
        dispatch({ type: 'SET_STATE', payload: JSON.parse(storedState) });
      }
    } catch (error) {
      console.error('Could not load state from local storage', error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('financeDashboardState', JSON.stringify(state));
    } catch (error) {
      console.error('Could not save state to local storage', error);
    }
  }, [state]);

  return (
    <DataContext.Provider value={{ state, dispatch }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
