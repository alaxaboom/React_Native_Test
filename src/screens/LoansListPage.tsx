import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { useLoanManagement } from "../hooks/useLoanManagement";

type NavigationProps = {
  onNavigate: (
    screen: "home" | "applications" | "profile" | "loan" | "loandetails"
  ) => void;
};

const LoansListPage: React.FC<NavigationProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { userLoans, loansLoading } = useLoanManagement();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "#FF9800"; // Оранжевый для U podrucima
      case "closed":
        return "#4CAF50"; // Зеленый для Zatvoreno
      case "pending":
        return "#2196F3"; // Синий для других статусов
      default:
        return "#666";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "In Progress";
      case "closed":
        return "Closed";
      case "pending":
        return "In Progress";
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sr-RS", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatAmount = (amount: number) => {
    return `${amount} BAM`;
  };

  if (loansLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading loans...</Text>
        </View>
      </SafeAreaView>
    );
  }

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

        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>FORZA</Text>
        </View>

        <TouchableOpacity style={styles.menuButton}>
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.numberCell]}>
            Broj aplikacije
          </Text>
          <Text style={[styles.headerCell, styles.statusCell]}>Status</Text>
          <Text style={[styles.headerCell, styles.dateCell]}>
            Kreirana dana
          </Text>
          <Text style={[styles.headerCell, styles.amountCell]}>
            Iznos kredita
          </Text>
          <Text style={[styles.headerCell, styles.detailsCell]}>Detalji</Text>
        </View>

        {/* Table Rows */}
        {userLoans && userLoans.length > 0 ? (
          userLoans.map((loan) => (
            <View key={loan.id} style={styles.tableRow}>
              <Text style={[styles.cell, styles.numberCell]}>
                {loan.applicationId}
              </Text>
              <Text
                style={[
                  styles.cell,
                  styles.statusCell,
                  { color: getStatusColor(loan.status) },
                ]}
              >
                {getStatusText(loan.status)}
              </Text>
              <Text style={[styles.cell, styles.dateCell]}>
                {formatDate(loan.createdAt)}
              </Text>
              <Text style={[styles.cell, styles.amountCell]}>
                {formatAmount(loan.loanAmount)}
              </Text>
              <TouchableOpacity
                style={[styles.cell, styles.detailsCell]}
                onPress={() => {
                  // Пока что просто логируем, детали сделаем потом
                  console.log("Loan details for:", loan.id);
                  // onNavigate("loandetails");
                }}
                disabled={true} // Отключаем пока что
              >
                <Text style={styles.detailsText}>Detalji</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="card-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No Loans</Text>
            <Text style={styles.emptySubtitle}>
              Још увек немате активних кредита
            </Text>
            <TouchableOpacity
              style={styles.newLoanButton}
              onPress={() => onNavigate("loan")}
            >
              <Text style={styles.newLoanButtonText}>
                Подни заявку за кредит
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    padding: 4,
  },
  logoContainer: {
    flex: 1,
    alignItems: "center",
  },
  logoText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  menuButton: {
    padding: 4,
  },
  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: "#333",
    marginVertical: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f8f9fa",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#dee2e6",
    marginTop: 16,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: "600",
    color: "#495057",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
    minHeight: 60,
    alignItems: "center",
  },
  cell: {
    fontSize: 13,
    color: "#333",
    textAlign: "center",
  },
  numberCell: {
    flex: 1.2,
    textAlign: "left",
  },
  statusCell: {
    flex: 1.3,
    fontWeight: "500",
  },
  dateCell: {
    flex: 1.3,
    fontSize: 12,
  },
  amountCell: {
    flex: 1.2,
    fontWeight: "600",
    color: "#4CAF50",
  },
  detailsCell: {
    flex: 1,
    alignItems: "center",
  },
  detailsText: {
    color: "#ccc", // Серый пока что отключено
    fontSize: 12,
    textDecorationLine: "underline",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  newLoanButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  newLoanButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default LoansListPage;
