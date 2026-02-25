import "./src/global.css";
import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import RootNavigator from "./src/navigation/RootNavigator";
import { initAuthListener } from "./src/services/auth";
import { initRevenueCat } from "./src/services/revenueCat";
import { useAuthStore } from "./src/stores/useAuthStore";

export default function App() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    initAuthListener();
  }, []);

  // Init RevenueCat after user is authenticated
  useEffect(() => {
    if (user) {
      initRevenueCat(user.id);
    }
  }, [user]);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <RootNavigator />
    </NavigationContainer>
  );
}
