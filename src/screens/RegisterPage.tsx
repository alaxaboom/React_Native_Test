import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";

type NavigationProps = {
  onNavigate: (screen: "home" | "login" | "otp") => void;
};

const RegisterPage: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [phone, setPhone] = useState("+387 36 576 489");
  const [jmbg, setJmbg] = useState("2432 1432 7658 5");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { register, isLoading, error } = useAuth();

  const handleRegister = async () => {
    if (
      !phone.trim() ||
      !jmbg.trim() ||
      !firstName.trim() ||
      !lastName.trim()
    ) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    // Очищаем номер телефона и JMBG от пробелов и спецсимволов для хранения
    const cleanPhone = phone.replace(/\s+/g, "");
    const cleanJmbg = jmbg.replace(/\s+/g, "");

    if (cleanJmbg.length !== 13) {
      Alert.alert("Error", "JMBG must contain 13 digits");
      return;
    }

    const userData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: cleanPhone,
      jmbg: cleanJmbg,
    };

    const result = await register(userData);
    if (result.success) {
      // В реальном приложении здесь был бы переход на OTP
      Alert.alert(
        "Registration Successful",
        "Welcome! Your account has been created.",
        [{ text: "OK", onPress: () => onNavigate("home") }]
      );
    } else {
      Alert.alert("Registration Error", result.error || "Unable to register");
    }
  };

  const formatPhone = (text: string) => {
    // Форматируем телефон как +387 36 576 489
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.startsWith("387")) {
      const formatted = cleaned.replace(
        /(\d{3})(\d{2})(\d{3})(\d{3})/,
        "+$1 $2 $3 $4"
      );
      return formatted;
    }
    return text;
  };

  const formatJmbg = (text: string) => {
    // Форматируем JMBG как 2432 1432 7658 5
    const cleaned = text.replace(/\D/g, "");
    const formatted = cleaned.replace(
      /(\d{4})(\d{4})(\d{4})(\d{1})/,
      "$1 $2 $3 $4"
    );
    return formatted;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => onNavigate("login")}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sign up</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        {/* Registration Form */}
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>First Name</Text>
            <TextInput
              style={styles.textInput}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Enter your first name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Last Name</Text>
            <TextInput
              style={styles.textInput}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Enter your last name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.textInput}
              value={phone}
              onChangeText={(text) => setPhone(formatPhone(text))}
              placeholder="+387 36 576 489"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              maxLength={16}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>JMBG</Text>
            <TextInput
              style={styles.textInput}
              value={jmbg}
              onChangeText={(text) => setJmbg(formatJmbg(text))}
              placeholder="2432 1432 7658 5"
              placeholderTextColor="#999"
              keyboardType="numeric"
              maxLength={16}
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <TouchableOpacity
            style={[
              styles.registerButton,
              isLoading && styles.registerButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.registerButtonText}>Registrate</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            By registering, you agree to our Terms of Service and Privacy
            Policy.
          </Text>
          <Text style={styles.infoSubtext}>
            We'll send you an SMS with a verification code.
          </Text>
        </View>

        {/* Login Link */}
        <View style={styles.loginSection}>
          <Text style={styles.loginPrompt}>Already have an account?</Text>
          <TouchableOpacity onPress={() => onNavigate("login")}>
            <Text style={styles.loginLink}>Log In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  formSection: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  textInput: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  errorText: {
    color: "#dc3545",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  registerButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  registerButtonDisabled: {
    backgroundColor: "#a0a0a0",
  },
  registerButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  infoSection: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  infoText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 8,
  },
  infoSubtext: {
    fontSize: 12,
    color: "#4CAF50",
    textAlign: "center",
    fontWeight: "500",
  },
  loginSection: {
    alignItems: "center",
    paddingVertical: 20,
    marginTop: "auto",
    marginBottom: 32,
  },
  loginPrompt: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  loginLink: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});

export default RegisterPage;
