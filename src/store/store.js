import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { combineReducers } from "@reduxjs/toolkit";
import transactionsReducer from "./transactionsSlice";
import investmentsReducer from "./investmentsSlice";

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["transactions", "investments"], // what to persist
};

const rootReducer = combineReducers({
  transactions: transactionsReducer,
  investments: investmentsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
});

export const persistor = persistStore(store);
