import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/store";
import { loginSuccess, logout, setLoading } from "../store/authSlice";
import {
  useRegisterUserMutation,
  useLazyLoginUserQuery,
  useUpdateUserMutation,
} from "../store/api";
import { User } from "../types";

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  const [registerUser] = useRegisterUserMutation();
  const [triggerLogin] = useLazyLoginUserQuery();
  const [updateUser] = useUpdateUserMutation();

  const [error, setError] = useState<string | null>(null);

  const register = async (userData: Omit<User, "id" | "createdAt">) => {
    try {
      setError(null);
      dispatch(setLoading(true));

      // Проверяем, не существует ли уже пользователь с таким телефоном или JMBG
      const existingUser = await triggerLogin({
        phone: userData.phone,
        jmbg: userData.jmbg,
      }).unwrap();

      if (existingUser) {
        throw new Error("User with such data already exists");
      }

      // Регистрируем нового пользователя
      const newUser = await registerUser(userData).unwrap();

      // Автоматически авторизуем
      dispatch(loginSuccess(newUser));

      return { success: true, user: newUser };
    } catch (err: any) {
      const errorMessage = err?.message || "Registration error";
      setError(errorMessage);
      dispatch(setLoading(false));
      return { success: false, error: errorMessage };
    }
  };

  const login = async (phone: string, jmbg: string) => {
    try {
      setError(null);
      dispatch(setLoading(true));

      const foundUser = await triggerLogin({ phone, jmbg }).unwrap();

      if (!foundUser) {
        throw new Error("User not found. Check phone and JMBG");
      }

      dispatch(loginSuccess(foundUser));
      return { success: true, user: foundUser };
    } catch (err: any) {
      const errorMessage = err?.message || "Authorization error";
      setError(errorMessage);
      dispatch(setLoading(false));
      return { success: false, error: errorMessage };
    }
  };

  const logoutUser = () => {
    dispatch(logout());
    setError(null);
  };

  const updateProfile = async (updatedData: Partial<User>) => {
    try {
      setError(null);

      if (!user?.id) {
        throw new Error("User not authorized");
      }

      const updatedUser = await updateUser({
        id: user.id,
        userData: updatedData,
      }).unwrap();

      dispatch(loginSuccess(updatedUser));
      return { success: true, user: updatedUser };
    } catch (err: any) {
      const errorMessage = err?.message || "Profile update error";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Утилита для проверки можно ли подавать заявку
  const canApplyForLoan = () => {
    return isAuthenticated && user !== null;
  };

  return {
    // Состояние
    user,
    isAuthenticated,
    isLoading,
    error,

    // Методы
    register,
    login,
    logout: logoutUser,
    updateProfile,
    canApplyForLoan,

    // Утилиты
    clearError: () => setError(null),
  };
};
