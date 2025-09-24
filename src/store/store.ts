import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer, PersistConfig } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appApi } from "./api";
import authReducer from "./authSlice";
import loanReducer from "./loanSlice";

// Настройка persist для auth (сохраняем авторизацию)
const authPersistConfig: PersistConfig<any> = {
  key: "auth",
  storage: AsyncStorage,
  whitelist: ["user", "isAuthenticated"], // Сохраняем только нужные поля
};

// Настройка persist для loan form (сохраняем частично заполненную форму)
const loanPersistConfig: PersistConfig<any> = {
  key: "loan",
  storage: AsyncStorage,
  whitelist: ["userData", "selectedProduct", "loanAmount", "loanPeriod"], // Не сохраняем currentStep
};

// Объединяем редюсеры
const rootReducer = combineReducers({
  // API
  [appApi.reducerPath]: appApi.reducer,

  // Persisted slices
  auth: persistReducer(authPersistConfig, authReducer),
  loan: persistReducer(loanPersistConfig, loanReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/FLUSH",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/PERSIST",
          "persist/PURGE",
          "persist/REGISTER",
        ],
      },
    }).concat(appApi.middleware),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Типизированные хуки
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

