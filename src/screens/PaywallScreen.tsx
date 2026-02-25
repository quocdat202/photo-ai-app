import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { PurchasesOffering } from "react-native-purchases";
import { getOfferings, purchasePackage, restorePurchases } from "../services/revenueCat";
import Button from "../components/ui/Button";
import PlanCard from "../components/paywall/PlanCard";
import { COLORS } from "../constants/theme";

const FEATURES = [
  "Unlimited AI processing",
  "HD exports without watermark",
  "All seller tool templates",
  "Priority support",
];

export default function PaywallScreen() {
  const navigation = useNavigation();
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getOfferings().then(setOffering).catch(() => {});
  }, []);

  const handlePurchase = async (packageId: string) => {
    setLoading(true);
    try {
      await purchasePackage(packageId);
      navigation.goBack();
    } catch (error: any) {
      if (!error.userCancelled) {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      await restorePurchases();
      Alert.alert("Success", "Purchases restored!");
      navigation.goBack();
    } catch {
      Alert.alert("Error", "No purchases to restore.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Close button */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>

        {/* Header */}
        <Text style={styles.title}>Unlock Premium</Text>
        <Text style={styles.subtitle}>
          Unlimited background removal, HD exports, and seller tools.
        </Text>

        {/* Features list */}
        <View style={styles.featureList}>
          {FEATURES.map((feature) => (
            <View key={feature} style={styles.featureRow}>
              <Text style={styles.checkmark}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <View style={styles.plans}>
          {offering?.availablePackages.map((pkg) => {
            const isLifetime = pkg.identifier.includes("lifetime");
            return (
              <PlanCard
                key={pkg.identifier}
                title={pkg.product.title}
                price={`${pkg.product.priceString}${!isLifetime ? " / month" : ""}`}
                isHighlighted={isLifetime}
                onPress={() => handlePurchase(pkg.identifier)}
              />
            );
          })}
        </View>

        {/* Restore */}
        <TouchableOpacity onPress={handleRestore} style={styles.restoreButton}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>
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
    paddingTop: 16,
  },
  closeText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 24,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 8,
  },
  featureList: {
    marginTop: 32,
    gap: 16,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkmark: {
    color: COLORS.success,
    fontSize: 18,
  },
  featureText: {
    color: COLORS.text,
    fontSize: 16,
  },
  plans: {
    marginTop: 32,
    gap: 12,
  },
  restoreButton: {
    marginTop: 24,
    alignItems: "center",
  },
  restoreText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
