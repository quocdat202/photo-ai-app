import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PlanType } from "../types";
import { MAX_FREE_USAGE } from "../constants/config";

interface SubscriptionState {
  isPremium: boolean;
  planType: PlanType;
  usageCount: number;
  usageDate: string;
  maxFreeUsage: number;
  setPremium: (isPremium: boolean, planType?: PlanType) => void;
  incrementUsage: () => void;
  resetUsage: () => void;
  canUseFeature: () => boolean;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      isPremium: false,
      planType: "free",
      usageCount: 0,
      usageDate: new Date().toISOString().split("T")[0],
      maxFreeUsage: MAX_FREE_USAGE,

      setPremium: (isPremium, planType = "free") =>
        set({ isPremium, planType }),

      incrementUsage: () => {
        const today = new Date().toISOString().split("T")[0];
        const { usageDate, usageCount } = get();
        if (usageDate !== today) {
          set({ usageCount: 1, usageDate: today });
        } else {
          set({ usageCount: usageCount + 1 });
        }
      },

      resetUsage: () =>
        set({ usageCount: 0, usageDate: new Date().toISOString().split("T")[0] }),

      canUseFeature: () => {
        const { isPremium, usageCount, maxFreeUsage, usageDate } = get();
        if (isPremium) return true;
        const today = new Date().toISOString().split("T")[0];
        if (usageDate !== today) return true;
        return usageCount < maxFreeUsage;
      },
    }),
    {
      name: "subscription-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        usageCount: state.usageCount,
        usageDate: state.usageDate,
      }),
    }
  )
);
