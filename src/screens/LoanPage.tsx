import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppDispatch, useAppSelector } from "../store/store";
import {
  setSelectedProduct,
  setLoanAmount,
  setLoanPeriod,
  setUserData,
  setCurrentStep,
  nextStep,
  previousStep,
  resetLoanForm,
} from "../store/loanSlice";
import { useAuth } from "../hooks/useAuth";
import { useLoanManagement } from "../hooks/useLoanManagement";

const { width } = Dimensions.get("window");

type LoanStep =
  | "productcategories"
  | "calculator"
  | "registration"
  | "confirmation";

type NavigationProps = {
  onNavigate: (
    screen: "home" | "loan" | "login" | "register" | "otp" | "password"
  ) => void;
};

const LoanPage: React.FC<NavigationProps> = ({ onNavigate }) => {
  const dispatch = useAppDispatch();
  const loanForm = useAppSelector((state) => state.loan);
  const { user, isAuthenticated, canApplyForLoan } = useAuth();
  const { submitLoanApplication, isCreating, prefillFormWithUserData, error } =
    useLoanManagement();

  // Local state для документов (не сохраняется)
  const [hasIdCard, setHasIdCard] = useState<boolean>(false);
  const [hasIncomeProof, setHasIncomeProof] = useState<boolean>(false);
  const [hasResidentialConfirmation, setHasResidentialConfirmation] =
    useState<boolean>(false);

  // Заполняем форму данными пользователя при загрузке (если авторизован)
  useEffect(() => {
    if (isAuthenticated && user && !loanForm.userData.firstName) {
      prefillFormWithUserData();
    }
  }, [isAuthenticated, user]);

  // Проверяем можно ли подавать заявку при переходе на registration
  useEffect(() => {
    if (loanForm.currentStep === "registration" && !canApplyForLoan()) {
      Alert.alert(
        "Authorization Required",
        "To submit a loan application, you need to log in or register.",
        [
          {
            text: "Cancel",
            onPress: () => dispatch(setCurrentStep("productcategories")),
          },
          { text: "Log In", onPress: () => onNavigate("login") },
        ]
      );
    }
  }, [loanForm.currentStep, canApplyForLoan]);

  // Проверяем есть ли пароль, если нет - создаем
  const checkPasswordAndNavigate = async () => {
    try {
      const existingPasscode = await AsyncStorage.getItem("app_passcode");
      if (!existingPasscode) {
        // Пароля нет - переходим к созданию
        onNavigate("password");
      } else {
        // Пароль есть - переходим на главную
        onNavigate("home");
      }
    } catch (error) {
      console.error("Error checking passcode:", error);
      // В случае ошибки переходим на главную
      onNavigate("home");
    }
  };

  const handleBack = () => {
    switch (loanForm.currentStep) {
      case "calculator":
        dispatch(setCurrentStep("productcategories"));
        break;
      case "registration":
        dispatch(setCurrentStep("calculator"));
        break;
      case "confirmation":
        dispatch(setCurrentStep("registration"));
        break;
      default:
        onNavigate("home");
        break;
    }
  };

  const handleNext = async () => {
    switch (loanForm.currentStep) {
      case "productcategories":
        if (loanForm.selectedProduct) {
          dispatch(setCurrentStep("calculator"));
        }
        break;
      case "calculator":
        dispatch(setCurrentStep("registration"));
        break;
      case "registration":
        if (canApplyForLoan()) {
          const result = await submitLoanApplication();
          if (result.success) {
            dispatch(setCurrentStep("confirmation"));
          } else {
            Alert.alert(
              "Error",
              result.error || "Unable to submit application"
            );
          }
        }
        break;
      case "confirmation":
        // Сбрасываем форму и проверяем пароль
        dispatch(resetLoanForm());
        // Проверяем есть ли пароль в приложении
        checkPasswordAndNavigate();
        break;
    }
  };

  const renderStepIndicator = () => {
    const steps: { key: LoanStep; label: string; icon: string }[] = [
      { key: "productcategories", label: "Product", icon: "apps" },
      { key: "calculator", label: "Amount", icon: "calculator" },
      { key: "registration", label: "Data", icon: "person" },
      { key: "confirmation", label: "Done", icon: "checkmark" },
    ];

    const currentIndex = steps.findIndex(
      (step) => step.key === loanForm.currentStep
    );

    return (
      <View style={styles.stepIndicator}>
        {steps.map((step, index) => (
          <React.Fragment key={step.key}>
            <View
              style={[
                styles.stepItem,
                index <= currentIndex && styles.stepItemActive,
              ]}
            >
              <View
                style={[
                  styles.stepCircle,
                  index <= currentIndex && styles.stepCircleActive,
                ]}
              >
                <Ionicons
                  name={step.icon as any}
                  size={20}
                  color={index <= currentIndex ? "white" : "#999"}
                />
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  index <= currentIndex && styles.stepLabelActive,
                ]}
              >
                {step.label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.stepConnector,
                  index < currentIndex && styles.stepConnectorActive,
                ]}
              />
            )}
          </React.Fragment>
        ))}
      </View>
    );
  };

  const renderCalculator = () => {
    const calculateMonthlyPayment = () => {
      const interestRate = 0.16678; // 166.78% annual rate
      const monthlyRate = interestRate / 12;
      const numPayments = loanForm.loanPeriod;
      const principal = loanForm.loanAmount;

      const monthlyPayment =
        (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
        (Math.pow(1 + monthlyRate, numPayments) - 1);

      return Math.round(monthlyPayment);
    };

    const getInterestAmount = () => {
      return Math.round((loanForm.loanAmount * 0.81) / loanForm.loanPeriod); // 81 BAM interest
    };

    const getCommission = () => {
      return Math.round(loanForm.loanAmount * 0.08); // ~8% commission
    };

    const getTotalReturn = () => {
      return Math.round(
        calculateMonthlyPayment() * loanForm.loanPeriod + getCommission()
      );
    };

    return (
      <View style={styles.screenContainer}>
        <Text style={styles.screenTitle}>Select amount and period</Text>
        <Text style={styles.screenSubtitle}>
          Step 2 of 4 • Estimated completion time: 2 min
        </Text>

        {/* Amount Slider */}
        <View style={styles.sliderContainer}>
          <Text style={styles.sliderLabel}>Adjust loan amount</Text>
          <Text style={styles.sliderValue}>{loanForm.loanAmount} BAM</Text>

          <View style={styles.sliderTrack}>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderMin}>600 BAM</Text>
              <Text style={styles.sliderMax}>3000 BAM</Text>
            </View>
            {/* Simple visual slider without touch events */}
            <View style={styles.slider}>
              <View
                style={[
                  styles.sliderFill,
                  {
                    width: `${
                      ((loanForm.loanAmount - 600) / (3000 - 600)) * 100
                    }%`,
                  },
                ]}
              />
              <View
                style={[
                  styles.sliderThumb,
                  {
                    left: `${
                      ((loanForm.loanAmount - 600) / (3000 - 600)) * 100
                    }%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Amount adjustment buttons */}
          <View style={styles.sliderButtons}>
            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() => {
                const newAmount = Math.max(600, loanForm.loanAmount - 100);
                dispatch(setLoanAmount(newAmount));
              }}
            >
              <Text style={styles.sliderButtonText}>-100</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() => {
                const newAmount = Math.min(3000, loanForm.loanAmount + 100);
                dispatch(setLoanAmount(newAmount));
              }}
            >
              <Text style={styles.sliderButtonText}>+100</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Period Slider */}
        <View style={styles.sliderContainer}>
          <Text style={styles.sliderLabel}>Adjust the period</Text>
          <Text style={styles.sliderValue}>{loanForm.loanPeriod} months</Text>

          <View style={styles.sliderTrack}>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderMin}>3 months</Text>
              <Text style={styles.sliderMax}>15 months</Text>
            </View>
            {/* Simple visual slider without touch events */}
            <View style={styles.slider}>
              <View
                style={[
                  styles.sliderFill,
                  { width: `${((loanForm.loanPeriod - 3) / (15 - 3)) * 100}%` },
                ]}
              />
              <View
                style={[
                  styles.sliderThumb,
                  { left: `${((loanForm.loanPeriod - 3) / (15 - 3)) * 100}%` },
                ]}
              />
            </View>
          </View>

          {/* Period adjustment buttons */}
          <View style={styles.sliderButtons}>
            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() => {
                const newPeriod = Math.max(3, loanForm.loanPeriod - 1);
                dispatch(setLoanPeriod(newPeriod));
              }}
            >
              <Text style={styles.sliderButtonText}>-1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() => {
                const newPeriod = Math.min(15, loanForm.loanPeriod + 1);
                dispatch(setLoanPeriod(newPeriod));
              }}
            >
              <Text style={styles.sliderButtonText}>+1</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Payment Info */}
        <View style={styles.paymentInfo}>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Monthly repayment</Text>
            <Text style={styles.paymentValue}>
              {calculateMonthlyPayment()} BAM
            </Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.loanDetails}>
          <View style={styles.detailRow}>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>Interest</Text>
              <Text style={styles.detailValue}>{getInterestAmount()} BAM</Text>
            </View>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>Interest rate</Text>
              <Text style={styles.detailValue}>166.78%</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>Commission</Text>
              <Text style={styles.detailValue}>{getCommission()} BAM</Text>
            </View>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>First instalment due date</Text>
              <Text style={styles.detailValue}>26 Aug, 2024</Text>
            </View>
          </View>

          <View style={styles.totalReturn}>
            <Text style={styles.totalLabel}>Total for return</Text>
            <Text style={styles.totalValue}>{getTotalReturn()} BAM</Text>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color="#999"
            />
          </View>

          <TouchableOpacity style={styles.infoSheet}>
            <Text style={styles.infoSheetText}>
              Mark that you have read the Information Sheet
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRegistration = () => {
    const isFormValid =
      loanForm.userData.firstName.trim() &&
      loanForm.userData.lastName.trim() &&
      loanForm.userData.phone.trim() &&
      loanForm.userData.jmbg.trim();

    return (
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Fill in the personal data</Text>
        <Text style={styles.screenSubtitle}>
          Step 3 of 4 • Estimated completion time: 1 min
        </Text>

        {/* Contact Info Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Fill in your contact info</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>First name</Text>
            <TextInput
              style={styles.textInput}
              value={loanForm.userData.firstName}
              onChangeText={(text) =>
                dispatch(setUserData({ firstName: text }))
              }
              placeholder="Enter your first name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Surname</Text>
            <TextInput
              style={styles.textInput}
              value={loanForm.userData.lastName}
              onChangeText={(text) => dispatch(setUserData({ lastName: text }))}
              placeholder="Enter your surname"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.textInput}
              value={loanForm.userData.phone}
              onChangeText={(text) => dispatch(setUserData({ phone: text }))}
              placeholder="+387 00 000 000"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          <Text style={styles.helperText}>
            To receive the code, code to log in to your account
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>JMBG</Text>
            <TextInput
              style={styles.textInput}
              value={loanForm.userData.jmbg}
              onChangeText={(text) => dispatch(setUserData({ jmbg: text }))}
              placeholder="13-digit unique citizen identification number"
              placeholderTextColor="#999"
              keyboardType="numeric"
              maxLength={13}
            />
          </View>
        </View>

        {/* Documents Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Add your documents</Text>
          <Text style={styles.sectionSubtitle}>(optional)</Text>

          <TouchableOpacity
            style={styles.documentItem}
            onPress={() => setHasIdCard(!hasIdCard)}
          >
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>
                — ID card (front and back)
              </Text>
              <Text style={styles.documentSubtitle}>
                Income proof (salary slip, not older than one year)
              </Text>
            </View>
            <View style={[styles.checkbox, hasIdCard && styles.checkboxActive]}>
              {hasIdCard && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.documentItem}
            onPress={() => setHasIncomeProof(!hasIncomeProof)}
          >
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>
                — Income proof (salary slip, not older than one year)
              </Text>
            </View>
            <View
              style={[styles.checkbox, hasIncomeProof && styles.checkboxActive]}
            >
              {hasIncomeProof && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.documentItem}
            onPress={() =>
              setHasResidentialConfirmation(!hasResidentialConfirmation)
            }
          >
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>
                — Residential confirmation (e.g. utility bill)
              </Text>
            </View>
            <View
              style={[
                styles.checkbox,
                hasResidentialConfirmation && styles.checkboxActive,
              ]}
            >
              {hasResidentialConfirmation && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addDocuments}>
            <Ionicons name="add" size={20} color="#4CAF50" />
            <Text style={styles.addDocumentsText}>Add documents</Text>
          </TouchableOpacity>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>
            Accept the <Text style={styles.termsLink}>general conditions</Text>,{" "}
            <Text style={styles.termsLink}>data processing</Text>,{" "}
            <Text style={styles.termsLink}>verification of personal data</Text>,{" "}
            <Text style={styles.termsLink}>credit history check</Text>,{" "}
            <Text style={styles.termsLink}>marketing terms</Text>.
          </Text>
        </View>

        {/* Bottom padding for scroll */}
        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  const renderProductCategories = () => (
    <View style={styles.screenContainer}>
      <Text style={styles.screenTitle}>Select a product</Text>
      <Text style={styles.screenSubtitle}>
        Step 1 of 4 • Estimated completion time: 2 min
      </Text>

      <View style={styles.productGrid}>
        <TouchableOpacity
          style={[
            styles.productCard,
            loanForm.selectedProduct === "microloan" &&
              styles.productCardSelected,
          ]}
          onPress={() => dispatch(setSelectedProduct("microloan"))}
        >
          <View style={styles.productIcon}>
            <Ionicons
              name="flash"
              size={24}
              color={
                loanForm.selectedProduct === "microloan" ? "#4CAF50" : "#999"
              }
            />
          </View>
          <Text style={styles.productTitle}>Non-purpose microloan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.productCard,
            loanForm.selectedProduct === "pensioner" &&
              styles.productCardSelected,
          ]}
          onPress={() => dispatch(setSelectedProduct("pensioner"))}
        >
          <View style={styles.productIcon}>
            <MaterialIcons
              name="elderly"
              size={24}
              color={
                loanForm.selectedProduct === "pensioner" ? "#4CAF50" : "#999"
              }
            />
          </View>
          <Text style={styles.productTitle}>Loan for pensioners</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.productCard,
            loanForm.selectedProduct === "installment" &&
              styles.productCardSelected,
          ]}
          onPress={() => dispatch(setSelectedProduct("installment"))}
        >
          <View style={styles.productIcon}>
            <Ionicons
              name="card"
              size={24}
              color={
                loanForm.selectedProduct === "installment" ? "#4CAF50" : "#999"
              }
            />
          </View>
          <Text style={styles.productTitle}>Installment loan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.productCard,
            loanForm.selectedProduct === "sonic" && styles.productCardSelected,
          ]}
          onPress={() => dispatch(setSelectedProduct("sonic"))}
        >
          <View style={styles.productIcon}>
            <Ionicons
              name="headset"
              size={24}
              color={loanForm.selectedProduct === "sonic" ? "#4CAF50" : "#999"}
            />
          </View>
          <Text style={styles.productTitle}>Sonic loan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.productCard,
            loanForm.selectedProduct === "quick" && styles.productCardSelected,
          ]}
          onPress={() => dispatch(setSelectedProduct("quick"))}
        >
          <View style={styles.productIcon}>
            <Ionicons
              name="rocket"
              size={24}
              color={loanForm.selectedProduct === "quick" ? "#4CAF50" : "#999"}
            />
          </View>
          <Text style={styles.productTitle}>Quick loan</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderConfirmation = () => (
    <View style={styles.confirmationContainer}>
      <View style={styles.successIcon}>
        <Ionicons name="checkmark" size={48} color="white" />
      </View>

      <Text style={styles.confirmationTitle}>
        Application successfully accepted
      </Text>
      <Text style={styles.confirmationText}>
        Thank you for filling out the application. It is currently being
        processed and we will contact you within 15 minutes for more
        information.
      </Text>
    </View>
  );

  const renderCurrentScreen = () => {
    switch (loanForm.currentStep) {
      case "productcategories":
        return renderProductCategories();
      case "calculator":
        return renderCalculator();
      case "registration":
        return renderRegistration();
      case "confirmation":
        return renderConfirmation();
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        {loanForm.currentStep === "confirmation" && (
          <TouchableOpacity style={styles.checkButton}>
            <Ionicons name="checkmark" size={24} color="#4CAF50" />
          </TouchableOpacity>
        )}
      </View>

      {/* Step Indicator */}
      {renderStepIndicator()}

      {/* Content */}
      <View style={styles.content}>{renderCurrentScreen()}</View>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            ((loanForm.currentStep === "productcategories" &&
              !loanForm.selectedProduct) ||
              (loanForm.currentStep === "registration" &&
                (!loanForm.userData.firstName.trim() ||
                  !loanForm.userData.lastName.trim() ||
                  !loanForm.userData.phone.trim() ||
                  !loanForm.userData.jmbg.trim()))) &&
              styles.continueButtonDisabled,
            isCreating && styles.continueButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={
            isCreating ||
            (loanForm.currentStep === "productcategories" &&
              !loanForm.selectedProduct) ||
            (loanForm.currentStep === "registration" &&
              (!loanForm.userData.firstName.trim() ||
                !loanForm.userData.lastName.trim() ||
                !loanForm.userData.phone.trim() ||
                !loanForm.userData.jmbg.trim()))
          }
        >
          <Text style={styles.continueButtonText}>
            {isCreating
              ? "Submitting..."
              : loanForm.currentStep === "confirmation"
              ? "Done"
              : "Continue"}
          </Text>
        </TouchableOpacity>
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
  checkButton: {
    padding: 8,
  },
  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: "#f9f9f9",
  },
  stepItem: {
    alignItems: "center",
    flex: 1,
  },
  stepItemActive: {
    alignItems: "center",
    flex: 1,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  stepCircleActive: {
    backgroundColor: "#4CAF50",
  },
  stepLabel: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
  },
  stepLabelActive: {
    color: "#4CAF50",
    fontWeight: "600",
  },
  stepConnector: {
    height: 2,
    backgroundColor: "#e0e0e0",
    flex: 1,
    marginHorizontal: 8,
    marginTop: -12,
  },
  stepConnectorActive: {
    backgroundColor: "#4CAF50",
  },
  content: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
    padding: 16,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // Extra padding for bottom content
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  screenSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 32,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  productCard: {
    width: (width - 48) / 2,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  productCardSelected: {
    borderColor: "#4CAF50",
    backgroundColor: "#f0f8ff",
  },
  productIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
    lineHeight: 18,
  },
  bottomContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  continueButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 25,
    paddingVertical: 16,
    alignItems: "center",
  },
  continueButtonDisabled: {
    backgroundColor: "#e0e0e0",
  },
  continueButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  // Calculator styles
  sliderContainer: {
    marginBottom: 32,
  },
  sliderLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  sliderValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  sliderTrack: {
    marginBottom: 8,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sliderMin: {
    fontSize: 12,
    color: "#999",
  },
  sliderMax: {
    fontSize: 12,
    color: "#999",
  },
  slider: {
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    position: "relative",
  },
  sliderFill: {
    height: 4,
    backgroundColor: "#4CAF50",
    borderRadius: 2,
  },
  sliderThumb: {
    position: "absolute",
    top: -8,
    width: 20,
    height: 20,
    backgroundColor: "#4CAF50",
    borderRadius: 10,
    marginLeft: -10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  sliderButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 60,
    alignItems: "center",
  },
  sliderButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  paymentInfo: {
    backgroundColor: "#f0f8ff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentLabel: {
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  paymentValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  loanDetails: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 16,
  },
  detailRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  detailColumn: {
    flex: 1,
    paddingRight: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  totalReturn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  totalLabel: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginRight: 8,
  },
  infoSheet: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#fff3cd",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#ffc107",
  },
  infoSheetText: {
    fontSize: 12,
    color: "#856404",
  },
  // Registration styles
  formSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "transparent",
  },
  helperText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    marginBottom: 16,
  },
  documentItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  documentInfo: {
    flex: 1,
    paddingRight: 12,
  },
  documentTitle: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  documentSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: {
    backgroundColor: "#4CAF50",
  },
  addDocuments: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingVertical: 12,
  },
  addDocumentsText: {
    fontSize: 16,
    color: "#4CAF50",
    fontWeight: "500",
    marginLeft: 8,
  },
  termsContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  termsText: {
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
  },
  termsLink: {
    color: "#4CAF50",
    textDecorationLine: "underline",
  },
  // Confirmation styles
  confirmationContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  confirmationTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 16,
  },
  confirmationText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
});

export default LoanPage;
