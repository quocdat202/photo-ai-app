import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { RootStackParamList } from "../navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function usePremium() {
  const navigation = useNavigation<Nav>();
  const { isPremium, canUseFeature } = useSubscriptionStore();

  const requirePremium = (feature: string): boolean => {
    if (isPremium) return true;
    if (!canUseFeature()) {
      navigation.navigate("Paywall", { feature });
      return false;
    }
    return true; // Still has free tries
  };

  return { isPremium, requirePremium };
}
