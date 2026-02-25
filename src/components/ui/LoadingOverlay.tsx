import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { COLORS } from "../../constants/theme";

interface LoadingOverlayProps {
  message?: string;
}

export default function LoadingOverlay({
  message = "Processing...",
}: LoadingOverlayProps) {
  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <ActivityIndicator size="large" color={COLORS.primaryLight} />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 32,
    borderRadius: 24,
    alignItems: "center",
  },
  text: {
    color: COLORS.text,
    marginTop: 16,
    fontSize: 16,
  },
});
