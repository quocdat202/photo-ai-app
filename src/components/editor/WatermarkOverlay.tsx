import { View, Text, StyleSheet } from "react-native";
import { useSubscriptionStore } from "../../stores/useSubscriptionStore";

export default function WatermarkOverlay() {
  const { isPremium } = useSubscriptionStore();

  if (isPremium) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: 5 }).map((_, i) => (
        <Text
          key={i}
          style={[
            styles.watermarkText,
            {
              top: `${15 + i * 20}%` as any,
              transform: [{ rotate: "-30deg" }],
            },
          ]}
        >
          Photo AI — Upgrade to Remove
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  watermarkText: {
    position: "absolute",
    color: "rgba(255, 255, 255, 0.25)",
    fontSize: 16,
    fontWeight: "bold",
    alignSelf: "center",
  },
});
