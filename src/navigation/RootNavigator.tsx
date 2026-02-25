import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuthStore } from "../stores/useAuthStore";
import TabNavigator from "./TabNavigator";
import EditorScreen from "../screens/EditorScreen";
import SellerToolsScreen from "../screens/SellerToolsScreen";
import PaywallScreen from "../screens/PaywallScreen";
import LoginScreen from "../screens/LoginScreen";
import { RootStackParamList } from "./types";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "../constants/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primaryLight} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen
            name="Editor"
            component={EditorScreen}
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="SellerTools"
            component={SellerToolsScreen}
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="Paywall"
            component={PaywallScreen}
            options={{ presentation: "modal" }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
