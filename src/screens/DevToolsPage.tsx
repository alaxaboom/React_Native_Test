import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTestUsers, TEST_CREDENTIALS } from "../utils/createTestUsers";
import { useAuth } from "../hooks/useAuth";
import { useLoanManagement } from "../hooks/useLoanManagement";

type NavigationProps = {
  onNavigate: (screen: "home") => void;
};

const DevToolsPage: React.FC<NavigationProps> = ({ onNavigate }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const { createTestUsers, clearTestData } = useTestUsers();
  const { user, isAuthenticated, login, logout } = useAuth();
  const { userApplications, userLoans } = useLoanManagement();

  const handleCreateTestUsers = async () => {
    setIsCreating(true);
    const result = await createTestUsers();
    setIsCreating(false);

    if (result.success) {
      Alert.alert("Success", result.message);
    } else {
      Alert.alert("Error", result.error);
    }
  };

  const handleClearData = async () => {
    Alert.alert("Confirmation", "Delete ALL data from the app?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsClearing(true);
          await clearTestData();
          logout(); // Выход из системы
          setIsClearing(false);
          Alert.alert("Done", "All data deleted");
        },
      },
    ]);
  };

  const handleQuickLogin = async (testUser: typeof TEST_CREDENTIALS.user1) => {
    const result = await login(testUser.phone, testUser.jmbg);
    if (result.success) {
      Alert.alert("Success", `Logged in as ${testUser.name}`);
    } else {
      Alert.alert(
        "Error",
        "User not found. Create test users first."
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => onNavigate("home")}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🛠️ Dev Tools</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {/* Current User Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Current User</Text>
          {isAuthenticated && user ? (
            <View style={styles.card}>
              <Text style={styles.cardText}>
                ✅ {user.firstName} {user.lastName}
              </Text>
              <Text style={styles.cardSubtext}>📞 {user.phone}</Text>
              <Text style={styles.cardSubtext}>🆔 {user.jmbg}</Text>
              <Text style={styles.cardSubtext}>
                📋 {userApplications.length} applications
              </Text>
              <Text style={styles.cardSubtext}>
                💰 {userLoans.length} loans
              </Text>
              <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                <Text style={styles.logoutButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.notAuthenticated}>❌ Not Authenticated</Text>
          )}
        </View>

        {/* Test Users Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 Test Users</Text>

          <TouchableOpacity
            style={[styles.actionButton, styles.createButton]}
            onPress={handleCreateTestUsers}
            disabled={isCreating}
          >
            {isCreating ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="person-add" size={20} color="white" />
                <Text style={styles.actionButtonText}>
                  Создать 3 тестовых пользователя
                </Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.helperText}>
            Создаст 3 пользователей с готовыми данными для тестирования
          </Text>
        </View>

        {/* Quick Login */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Quick Login</Text>

          {Object.entries(TEST_CREDENTIALS).map(([key, user]) => (
            <TouchableOpacity
              key={key}
              style={styles.userCard}
              onPress={() => handleQuickLogin(user)}
            >
              <View>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userDetails}>📞 {user.phone}</Text>
                <Text style={styles.userDetails}>🆔 {user.jmbg}</Text>
              </View>
              <Ionicons name="log-in" size={20} color="#4CAF50" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗑️ Data Management</Text>

          <TouchableOpacity
            style={[styles.actionButton, styles.dangerButton]}
            onPress={handleClearData}
            disabled={isClearing}
          >
            {isClearing ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="trash" size={20} color="white" />
                <Text style={styles.actionButtonText}>Clear All Data</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.helperText}>
            ⚠️ Удалит всех пользователей, заявки и кредиты из AsyncStorage
          </Text>
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📖 Instructions</Text>
          <View style={styles.instructionsCard}>
            <Text style={styles.instructionStep}>
              1️⃣ Create test users
            </Text>
            <Text style={styles.instructionStep}>
              2️⃣ Use quick login
            </Text>
            <Text style={styles.instructionStep}>
              3️⃣ Test loan applications
            </Text>
            <Text style={styles.instructionStep}>
              4️⃣ Clear data when needed
            </Text>
          </View>
        </View>
      </ScrollView>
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
    paddingHorizontal: 16,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  cardText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  cardSubtext: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  notAuthenticated: {
    fontSize: 16,
    color: "#dc3545",
    textAlign: "center",
    paddingVertical: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  createButton: {
    backgroundColor: "#4CAF50",
  },
  dangerButton: {
    backgroundColor: "#dc3545",
  },
  actionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
  helperText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  userName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  userDetails: {
    fontSize: 12,
    color: "#666",
  },
  logoutButton: {
    backgroundColor: "#dc3545",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  logoutButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  },
  instructionsCard: {
    backgroundColor: "#fff3cd",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ffeaa7",
  },
  instructionStep: {
    fontSize: 14,
    color: "#856404",
    marginBottom: 8,
    lineHeight: 20,
  },
});

export default DevToolsPage;
