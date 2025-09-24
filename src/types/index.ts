export interface User {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  jmbg: string;
  email?: string;
  createdAt: string;
}

export interface LoanApplication {
  id: string;
  userId: string; // Привязка к пользователю
  brojAplikacije: string;
  status: "pending" | "approved" | "rejected" | "completed";
  selectedProduct: string;
  loanAmount: number;
  loanPeriod: number;
  datumAplikacije: string;
  iznosKredita: number;
  datumOtplate?: string;
  monthlyPayment?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LoanDetails {
  id: string;
  applicationId: string;
  userId: string;
  kreiranaData: string;
  iznosKredita: number;
  status: "active" | "paid" | "overdue";
  remainingAmount: number;
  nextPaymentDate?: string;
}

export type LoanStep =
  | "productcategories"
  | "calculator"
  | "registration"
  | "confirmation";

export interface LoanFormData {
  selectedProduct: string;
  loanAmount: number;
  loanPeriod: number;
  userData: {
    firstName: string;
    lastName: string;
    phone: string;
    jmbg: string;
  };
  currentStep: LoanStep;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

