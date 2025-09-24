import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

type NavigationProps = {
  onNavigate: (
    screen:
      | "home"
      | "loan"
      | "login"
      | "register"
      | "otp"
      | "password"
      | "biometrics"
      | "devtools"
      | "applications"
      | "loans"
      | "profile"
  ) => void;
  isAuthenticated: boolean;
};

const HomePage: React.FC<NavigationProps> = ({
  onNavigate,
  isAuthenticated,
}) => {
  const handleApplyForLoan = () => {
    onNavigate("loan");
  };

  const handleCallMeBack = () => {
    console.log("Navigate to CallMeBackPage");
  };

  const handleLogin = () => {
    if (isAuthenticated) {
      onNavigate("profile");
    } else {
      onNavigate("login");
    }
  };

  const handleApplicationsList = () => {
    onNavigate("applications");
  };

  const handleLoansList = () => {
    onNavigate("loans");
  };

  const handleProfile = () => {
    onNavigate("profile");
  };

  const handleHowToPay = () => {
    console.log("Navigate to HowToPayPage");
  };

  const handleLocations = () => {
    console.log("Navigate to LocationPage");
  };

  const handleContacts = () => {
    console.log("Navigate to ContactUsPage");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["#4CAF50", "#2E7D32", "#1B5E20"]}
        style={styles.gradientContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.welcomeTitle}>Welcome to{"\n"}Forza App</Text>
              <Text style={styles.subtitle}>Quick loans in 15 minutes</Text>
            </View>
            {/* Temporary Dev Tools Button */}
            {__DEV__ && (
              <TouchableOpacity
                style={styles.devButton}
                onPress={() => onNavigate("devtools")}
              >
                <Ionicons name="construct" size={18} color="white" />
                <Text style={styles.devButtonText}>DEV</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Benefits Cards */}
          <View style={styles.benefitsContainer}>
            <View style={styles.benefitsRow}>
              <View style={[styles.benefitCard, styles.topLeft]}>
                <Ionicons name="checkmark" size={18} color="white" />
                <Text style={styles.benefitText}>
                  30 days without{"\n"}interest or costs
                </Text>
              </View>
              <View style={[styles.benefitCard, styles.topRight]}>
                <Ionicons name="checkmark" size={18} color="white" />
                <Text style={styles.benefitText}>
                  Up to 36 months of{"\n"}repayment
                </Text>
              </View>
            </View>
            <View style={styles.benefitsRow}>
              <View style={[styles.benefitCard, styles.bottomLeft]}>
                <Ionicons name="checkmark" size={18} color="white" />
                <Text style={styles.benefitText}>Approval on the spot</Text>
              </View>
              <View style={[styles.benefitCard, styles.bottomRight]}>
                <Ionicons name="checkmark" size={18} color="white" />
                <Text style={styles.benefitText}>No hidden costs</Text>
              </View>
            </View>
          </View>
        </View>

        {/* White Content Section */}
        <View style={styles.contentSection}>
          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleApplyForLoan}
            >
              <View style={styles.iconContainer}>
                <MaterialIcons name="description" size={28} color="white" />
              </View>
              <View style={styles.actionButtonTextContainer}>
                <Text style={styles.actionButtonTitle}>Apply for a loan</Text>
                <Text style={styles.actionButtonSubtitle}>1 day approve</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleCallMeBack}
            >
              <View style={styles.iconContainer}>
                <Ionicons name="call" size={28} color="white" />
              </View>
              <View style={styles.actionButtonTextContainer}>
                <Text style={styles.actionButtonTitle}>Call me back</Text>
                <Text style={styles.actionButtonSubtitle}>Loan by phone</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Login Section */}
          <View style={styles.loginSection}>
            {isAuthenticated ? (
              <>
                <Text style={styles.loginPrompt}>Welcome back!</Text>
                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleProfile}
                >
                  <Text style={styles.loginButtonText}>View Profile</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.loginPrompt}>or login here</Text>
                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleLogin}
                >
                  <Text style={styles.loginButtonText}>Log In</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Authenticated User Navigation - appears above regular navigation */}
      {isAuthenticated && (
        <View style={styles.authBottomNavigation}>
          <TouchableOpacity
            style={styles.authNavButton}
            onPress={handleApplicationsList}
          >
            <Text style={styles.authNavButtonText}>Apps</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.authNavButton}
            onPress={handleLoansList}
          >
            <Text style={styles.authNavButtonText}>Loans</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.authNavButton}
            onPress={() => onNavigate("loan")}
          >
            <Text style={styles.authNavButtonText}>New app</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.authNavButton}
            onPress={handleProfile}
          >
            <Text style={styles.authNavButtonText}>Profile</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Regular Bottom Navigation - always visible */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color="#4CAF50" />
          <Text style={styles.navTextActive}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={handleHowToPay}>
          <Ionicons name="card" size={24} color="#999" />
          <Text style={styles.navText}>How to pay</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={handleLocations}>
          <Ionicons name="location" size={24} color="#999" />
          <Text style={styles.navText}>Locations</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={handleContacts}>
          <Ionicons name="chatbubble" size={24} color="#999" />
          <Text style={styles.navText}>Contacts</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  gradientContainer: {
    flex: 1,
  },
  headerSection: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    justifyContent: "center",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  devButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  devButtonText: {
    color: "white",
    fontSize: 10,
    fontWeight: "600",
    marginLeft: 4,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 18,
    color: "white",
    textAlign: "center",
    marginBottom: 40,
    opacity: 0.9,
  },
  benefitsContainer: {
    marginHorizontal: 12,
    marginTop: 16,
  },
  benefitsRow: {
    flexDirection: "row",
  },
  benefitCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  topLeft: {
    borderTopLeftRadius: 16,
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 0,
    borderRightWidth: 0.25,
    borderBottomWidth: 0.25,
  },
  topRight: {
    borderTopRightRadius: 16,
    borderTopLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: 0,
    borderLeftWidth: 0.25,
    borderBottomWidth: 0.25,
  },
  bottomLeft: {
    borderBottomLeftRadius: 16,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    borderRightWidth: 0.25,
    borderTopWidth: 0.25,
  },
  bottomRight: {
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 0,
    borderLeftWidth: 0.25,
    borderTopWidth: 0.25,
  },
  benefitText: {
    color: "white",
    fontSize: 13,
    marginLeft: 8,
    fontWeight: "500",
    lineHeight: 16,
    flex: 1,
  },
  contentSection: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 20,
    minHeight: height * 0.4,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  actionButton: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    width: (width - 64) / 2,
    minHeight: 120,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  actionButtonTextContainer: {
    alignItems: "center",
  },
  actionButtonTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
    marginBottom: 4,
  },
  actionButtonSubtitle: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  loginSection: {
    alignItems: "center",
  },
  loginPrompt: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  loginButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 25,
    paddingHorizontal: 48,
    paddingVertical: 14,
    width: width - 48,
  },
  loginButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  bottomNavigation: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    justifyContent: "space-around",
  },
  navItem: {
    alignItems: "center",
    paddingVertical: 4,
  },
  navText: {
    fontSize: 10,
    color: "#999",
    marginTop: 4,
  },
  navTextActive: {
    fontSize: 10,
    color: "#4CAF50",
    marginTop: 4,
    fontWeight: "600",
  },
  // Authenticated user bottom navigation styles
  authBottomNavigation: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    justifyContent: "space-between",
    gap: 12,
  },
  authNavButton: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#4CAF50",
    minHeight: 60,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  authNavButtonText: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "600",
    textAlign: "center",
  },
});

export default HomePage;
