import { useState } from "react";
import { Alert } from "react-native";
import { removeBackground } from "../services/ai/removeBg";
import { enhanceImage } from "../services/ai/enhance";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { useEditorStore } from "../stores/useEditorStore";

export function useProcessImage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const { canUseFeature, incrementUsage, isPremium } = useSubscriptionStore();
  const { setProcessedUri } = useEditorStore();

  const process = async (
    imageUri: string,
    type: "removeBg" | "enhance"
  ): Promise<string | null> => {
    if (!canUseFeature()) {
      Alert.alert(
        "Upgrade Required",
        "You've used all free tries today. Upgrade to Premium for unlimited access."
      );
      return null;
    }

    setIsProcessing(true);
    try {
      let resultUri: string;

      switch (type) {
        case "removeBg":
          resultUri = await removeBackground(imageUri);
          break;
        case "enhance":
          resultUri = await enhanceImage(imageUri);
          break;
      }

      if (!isPremium) {
        incrementUsage();
      }

      setProcessedUri(resultUri);
      return resultUri;
    } catch (error: any) {
      Alert.alert("Error", error.message || "Something went wrong");
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  return { process, isProcessing };
}
