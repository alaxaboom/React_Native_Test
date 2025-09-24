import { useRegisterUserMutation, useClearAllDataMutation } from "../store/api";

export const useTestUsers = () => {
  const [registerUser] = useRegisterUserMutation();
  const [clearAllData] = useClearAllDataMutation();

  const createTestUsers = async () => {
    try {
      const testUsers = [
        {
          firstName: "Marko",
          lastName: "Petrovic",
          phone: "+38765123456",
          jmbg: "1234567890123",
          email: "marko@example.com",
        },
        {
          firstName: "Ana",
          lastName: "Nikolic",
          phone: "+38765987654",
          jmbg: "9876543210987",
          email: "ana@example.com",
        },
        {
          firstName: "Stefan",
          lastName: "Jovanovic",
          phone: "+38765555111",
          jmbg: "1111222233334",
          email: "stefan@example.com",
        },
      ];

      const createdUsers = [];

      for (const userData of testUsers) {
        const user = await registerUser(userData).unwrap();
        createdUsers.push(user);
      }

      console.log("✅ Test users created:", createdUsers);

      return {
        success: true,
        users: createdUsers,
        message: `Created ${createdUsers.length} test users`,
      };
    } catch (error) {
      console.error("❌ Error creating test users:", error);
      return {
        success: false,
        error: (error as any)?.message || "Unknown error",
      };
    }
  };

  const clearTestData = async () => {
    try {
      await clearAllData().unwrap();
      console.log("🧹 All test data deleted");
      return { success: true, message: "All data cleared" };
    } catch (error) {
      console.error("❌ Data clearing error:", error);
      return {
        success: false,
        error: (error as any)?.message || "Clearing error",
      };
    }
  };

  return {
    createTestUsers,
    clearTestData,
  };
};

// Готовые тестовые данные для быстрого копирования
export const TEST_CREDENTIALS = {
  user1: {
    phone: "+38765123456",
    jmbg: "1234567890123",
    name: "Marko Petrovic",
  },
  user2: {
    phone: "+38765987654",
    jmbg: "9876543210987",
    name: "Ana Nikolic",
  },
  user3: {
    phone: "+38765555111",
    jmbg: "1111222233334",
    name: "Stefan Jovanovic",
  },
};
