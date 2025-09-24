import React, { useState, useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { store, persistor } from "./src/store/store";
import { useAuth } from "./src/hooks/useAuth";
import HomePage from "./src/screens/HomePage";
import LoanPage from "./src/screens/LoanPage";
import LoginPage from "./src/screens/LoginPage";
import RegisterPage from "./src/screens/RegisterPage";
import OTPPage from "./src/screens/OTPPage";
import DevToolsPage from "./src/screens/DevToolsPage";
import PasswordPage from "./src/screens/PasswordPage";
import BiometricsPage from "./src/screens/BiometricsPage";
import ResetPasswordPage from "./src/screens/ResetPasswordPage";
import ApplicationsListPage from "./src/screens/ApplicationsListPage";
import LoansListPage from "./src/screens/LoansListPage";

type Screen =
  | "home"
  | "loan"
  | "login"
  | "register"
  | "otp"
  | "password"
  | "biometrics"
  | "resetpassword"
  | "devtools"
  | "applications"
  | "loans"
  | "profile";

// Компонент загрузки
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#4CAF50" />
    <Text style={styles.loadingText}>Loading...</Text>
  </View>
);

// Основная навигация
const AppNavigator = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [isPasscodeChecked, setIsPasscodeChecked] = useState(false);
  const [needsPasscode, setNeedsPasscode] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();

  // Проверяем пароль при запуске приложения
  useEffect(() => {
    const checkPasscode = async () => {
      try {
        const existingPasscode = await AsyncStorage.getItem("app_passcode");
        if (existingPasscode) {
          // Пароль есть - нужно его ввести
          setNeedsPasscode(true);
          setCurrentScreen("password");
        }
        setIsPasscodeChecked(true);
      } catch (error) {
        console.error("Error checking passcode:", error);
        setIsPasscodeChecked(true);
      }
    };

    checkPasscode();
  }, []);

  const navigateTo = (screen: Screen) => {
    // Если пользователь ввел пароль, сбрасываем флаг
    if (screen === "home" && needsPasscode) {
      setNeedsPasscode(false);
    }
    setCurrentScreen(screen);
  };

  // Если загружаются данные авторизации или проверяется пароль
  if (isLoading || !isPasscodeChecked) {
    return <LoadingScreen />;
  }

  // Простая навигация (позже заменим на React Navigation)
  switch (currentScreen) {
    case "home":
      return (
        <HomePage onNavigate={navigateTo} isAuthenticated={isAuthenticated} />
      );
    case "loan":
      return <LoanPage onNavigate={navigateTo} />;
    case "login":
      return <LoginPage onNavigate={navigateTo} />;
    case "register":
      return <RegisterPage onNavigate={navigateTo} />;
    case "otp":
      return <OTPPage onNavigate={navigateTo} />;
    case "password":
      return (
        <PasswordPage
          onNavigate={navigateTo}
          mode={needsPasscode ? "enter" : "create"}
        />
      );
    case "biometrics":
      return <BiometricsPage onNavigate={navigateTo} />;
    case "resetpassword":
      return <ResetPasswordPage onNavigate={navigateTo} />;
    case "devtools":
      return <DevToolsPage onNavigate={navigateTo} />;
    case "applications":
      return <ApplicationsListPage onNavigate={navigateTo} />;
    case "loans":
      return <LoansListPage onNavigate={navigateTo} />;
    // case "profile":
    //   return <ProfilePage onNavigate={navigateTo} />;
    default:
      return (
        <HomePage onNavigate={navigateTo} isAuthenticated={isAuthenticated} />
      );
  }
};

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PersistGate loading={<LoadingScreen />} persistor={persistor}>
          <AppNavigator />
        </PersistGate>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
});
