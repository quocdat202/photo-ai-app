import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Constants from "expo-constants";
import { signOut } from "../services/auth";
import { useAuthStore } from "../stores/useAuthStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import Button from "../components/ui/Button";
import { RootStackParamList } from "../navigation/types";
import { COLORS } from "../constants/theme";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const { isPremium, planType } = useSubscriptionStore();
  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>

        {/* User info */}
        <View style={styles.userCard}>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.plan}>
            Plan: {isPremium ? planType.toUpperCase() : "FREE"}
          </Text>
        </View>

        {/* Upgrade button for free users */}
        {!isPremium && (
          <View style={{ marginTop: 16 }}>
            <Button
              title="Upgrade to Premium"
              onPress={() => navigation.navigate("Paywall", { feature: "settings" })}
            />
          </View>
        )}

        {/* Sign out */}
        <View style={styles.signOutContainer}>
          <Text style={styles.versionText}>Version {appVersion}</Text>
          <Button title="Sign Out" onPress={signOut} variant="outline" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
  },
  userCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 16,
    marginTop: 24,
  },
  email: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
  },
  plan: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  versionText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textAlign: "center",
    marginBottom: 16,
  },
  signOutContainer: {
    marginTop: "auto",
    paddingBottom: 32,
  },
});
