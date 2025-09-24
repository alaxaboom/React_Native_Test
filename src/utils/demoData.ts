import { useAppDispatch } from "../store/store";
import {
  useClearAllDataMutation,
  useRegisterUserMutation,
  useCreateLoanApplicationMutation,
} from "../store/api";

export const useDemoData = () => {
  const [clearAllData] = useClearAllDataMutation();
  const [registerUser] = useRegisterUserMutation();
  const [createApplication] = useCreateLoanApplicationMutation();

  const createDemoUser = async () => {
    try {
      const demoUser = {
        firstName: "Marko",
        lastName: "Petrovic",
        phone: "+387 65 123 456",
        jmbg: "1234567890123",
        email: "marko@example.com",
      };

      const user = await registerUser(demoUser).unwrap();
      console.log("Demo user created:", user);

      // Создаем демо заявку
      const demoApplication = {
        userId: user.id,
        status: "pending" as const,
        selectedProduct: "microloan",
        loanAmount: 1500,
        loanPeriod: 6,
        datumAplikacije: new Date().toISOString(),
        iznosKredita: 1500,
        monthlyPayment: 280,
      };

      const application = await createApplication(demoApplication).unwrap();
      console.log("Demo application created:", application);

      return { user, application };
    } catch (error) {
      console.error("Error creating demo data:", error);
      return null;
    }
  };

  const clearDemoData = async () => {
    try {
      await clearAllData().unwrap();
      console.log("All demo data cleared");
    } catch (error) {
      console.error("Error clearing demo data:", error);
    }
  };

  return {
    createDemoUser,
    clearDemoData,
  };
};
