import { Platform } from "react-native";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { REVENUECAT_IOS_KEY, REVENUECAT_ANDROID_KEY } from "../constants/config";
import { PlanType } from "../types";

// Lazy-load to avoid crash in Expo Go
function getPurchases() {
  try {
    return require("react-native-purchases").default;
  } catch {
    throw new Error("RevenueCat is not available. Use a development build (npx expo run:ios).");
  }
}

export async function initRevenueCat(userId?: string) {
  const apiKey = Platform.OS === "ios" ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

  // Skip if API key is not configured
  if (!apiKey || apiKey.includes("YOUR_")) {
    console.log("RevenueCat: API key not configured, skipping. App will run in free mode.");
    return;
  }

  try {
    const Purchases = getPurchases();

    Purchases.configure({ apiKey, appUserID: userId });

    const customerInfo = await Purchases.getCustomerInfo();
    syncSubscriptionState(customerInfo);

    Purchases.addCustomerInfoUpdateListener((info: any) => {
      syncSubscriptionState(info);
    });
  } catch {
    // RevenueCat not available (Expo Go) — skip silently
    console.warn("RevenueCat not available, skipping initialization");
  }
}

function syncSubscriptionState(info: any) {
  const isPremium = info.entitlements.active["premium"] !== undefined;

  let planType: PlanType = "free";

  if (isPremium) {
    const entitlement = info.entitlements.active["premium"];
    planType = entitlement.productIdentifier.includes("lifetime")
      ? "lifetime"
      : "monthly";
  }

  useSubscriptionStore.getState().setPremium(isPremium, planType);
}

export async function getOfferings(): Promise<any | null> {
  const Purchases = getPurchases();
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function purchasePackage(packageId: string) {
  const Purchases = getPurchases();
  const offerings = await Purchases.getOfferings();
  const pkg = offerings.current?.availablePackages.find(
    (p: any) => p.identifier === packageId
  );

  if (!pkg) throw new Error("Package not found");

  const { customerInfo } = await Purchases.purchasePackage(pkg);
  syncSubscriptionState(customerInfo);
}

export async function restorePurchases() {
  const Purchases = getPurchases();
  const customerInfo = await Purchases.restorePurchases();
  syncSubscriptionState(customerInfo);
}
