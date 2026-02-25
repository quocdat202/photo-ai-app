import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { COLORS } from "../../constants/theme";

interface PlanCardProps {
  title: string;
  price: string;
  isHighlighted?: boolean;
  onPress: () => void;
}

export default function PlanCard({
  title,
  price,
  isHighlighted = false,
  onPress,
}: PlanCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, isHighlighted && styles.highlighted]}
      onPress={onPress}
    >
      {isHighlighted && <Text style={styles.badge}>BEST VALUE</Text>}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.price}>{price}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  highlighted: {
    borderColor: COLORS.primary,
    backgroundColor: "rgba(26, 58, 138, 0.1)",
  },
  badge: {
    color: COLORS.primaryLight,
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "600",
  },
  price: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
});
