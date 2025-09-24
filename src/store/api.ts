import { createApi } from "@reduxjs/toolkit/query/react";
import asyncStorageBaseQuery from "./asyncStorageBaseQuery";
import { User, LoanApplication, LoanDetails } from "../types";

export const appApi = createApi({
  reducerPath: "appApi",
  baseQuery: asyncStorageBaseQuery(),
  tagTypes: ["User", "LoanApplication", "LoanDetails"],
  endpoints: (builder) => ({
    // === USER MANAGEMENT ===

    // Регистрация пользователя
    registerUser: builder.mutation<User, Omit<User, "id" | "createdAt">>({
      query: (userData) => ({
        url: "users",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: ["User"],
    }),

    // Авторизация по телефону + JMBG
    loginUser: builder.query<User | null, { phone: string; jmbg: string }>({
      query: ({ phone, jmbg }) => ({
        url: "users",
        method: "GET",
      }),
      transformResponse: (response: User[]) => {
        return (
          response.find((user) => user.phone === phone && user.jmbg === jmbg) ||
          null
        );
      },
      providesTags: ["User"],
    }),

    // Получение пользователя по ID
    getUserById: builder.query<User | null, string>({
      query: (id) => ({
        url: "users",
        method: "GET",
        params: { id },
      }),
      providesTags: ["User"],
    }),

    // Обновление данных пользователя
    updateUser: builder.mutation<User, { id: string; userData: Partial<User> }>(
      {
        query: ({ id, userData }) => ({
          url: "users",
          method: "PUT",
          body: userData,
          params: { id },
        }),
        invalidatesTags: ["User"],
      }
    ),

    // === LOAN APPLICATIONS ===

    // Создание заявки на кредит
    createLoanApplication: builder.mutation<
      LoanApplication,
      Omit<LoanApplication, "id" | "createdAt" | "updatedAt" | "brojAplikacije">
    >({
      query: (applicationData) => {
        const brojAplikacije = `LA${Date.now()}${Math.floor(
          Math.random() * 1000
        )
          .toString()
          .padStart(3, "0")}`;
        return {
          url: "loanApplications",
          method: "POST",
          body: {
            ...applicationData,
            brojAplikacije,
          },
        };
      },
      invalidatesTags: ["LoanApplication"],
    }),

    // Получение всех заявок пользователя
    getUserLoanApplications: builder.query<LoanApplication[], string>({
      query: (userId) => ({
        url: "loanApplications",
        method: "GET",
        params: { userId },
      }),
      providesTags: ["LoanApplication"],
    }),

    // Получение конкретной заявки
    getLoanApplicationById: builder.query<LoanApplication | null, string>({
      query: (id) => ({
        url: "loanApplications",
        method: "GET",
        params: { id },
      }),
      providesTags: ["LoanApplication"],
    }),

    // Обновление статуса заявки
    updateLoanApplicationStatus: builder.mutation<
      LoanApplication,
      { id: string; status: LoanApplication["status"] }
    >({
      query: ({ id, status }) => ({
        url: "loanApplications",
        method: "PUT",
        body: { status },
        params: { id },
      }),
      invalidatesTags: ["LoanApplication", "LoanDetails"],
    }),

    // === LOAN DETAILS (Активные кредиты) ===

    // Создание активного кредита (после одобрения заявки)
    createLoanDetails: builder.mutation<
      LoanDetails,
      Omit<LoanDetails, "id" | "kreiranaData">
    >({
      query: (loanData) => ({
        url: "loanDetails",
        method: "POST",
        body: {
          ...loanData,
          kreiranaData: new Date().toISOString(),
        },
      }),
      invalidatesTags: ["LoanDetails"],
    }),

    // Получение всех кредитов пользователя
    getUserLoanDetails: builder.query<LoanDetails[], string>({
      query: (userId) => ({
        url: "loanDetails",
        method: "GET",
        params: { userId },
      }),
      providesTags: ["LoanDetails"],
    }),

    // Получение конкретного кредита
    getLoanDetailsById: builder.query<LoanDetails | null, string>({
      query: (id) => ({
        url: "loanDetails",
        method: "GET",
        params: { id },
      }),
      providesTags: ["LoanDetails"],
    }),

    // === УТИЛИТЫ ===

    // Очистка всех данных (для разработки)
    clearAllData: builder.mutation<{ success: boolean }, void>({
      queryFn: async () => {
        try {
          const AsyncStorage = await import(
            "@react-native-async-storage/async-storage"
          );
          await AsyncStorage.default.multiRemove([
            "users",
            "loanApplications",
            "loanDetails",
          ]);
          return { data: { success: true } };
        } catch (error) {
          return { error };
        }
      },
      invalidatesTags: ["User", "LoanApplication", "LoanDetails"],
    }),
  }),
});

export const {
  // Users
  useRegisterUserMutation,
  useLazyLoginUserQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,

  // Loan Applications
  useCreateLoanApplicationMutation,
  useGetUserLoanApplicationsQuery,
  useGetLoanApplicationByIdQuery,
  useUpdateLoanApplicationStatusMutation,

  // Loan Details
  useCreateLoanDetailsMutation,
  useGetUserLoanDetailsQuery,
  useGetLoanDetailsByIdQuery,

  // Utils
  useClearAllDataMutation,
} = appApi;

