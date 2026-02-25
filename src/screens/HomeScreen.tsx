import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useImagePicker } from "../hooks/useImagePicker";
import Button from "../components/ui/Button";
import { RootStackParamList } from "../navigation/types";
import { COLORS } from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { pickFromGallery, takePhoto } = useImagePicker();

  const handlePickImage = async () => {
    const uri = await pickFromGallery();
    if (uri) {
      navigation.navigate("Editor", { imageUri: uri });
    }
  };

  const handleTakePhoto = async () => {
    const uri = await takePhoto();
    if (uri) {
      navigation.navigate("Editor", { imageUri: uri });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Photo AI</Text>
        <Text style={styles.subtitle}>
          Remove backgrounds, enhance photos, create seller-ready images.
        </Text>

        <View style={styles.heroContainer}>
          <Ionicons name="image-outline" size={120} color={COLORS.primary} />
        </View>

        <View style={styles.buttons}>
          <Button title="Choose from Gallery" onPress={handlePickImage} />
          <View style={{ height: 12 }} />
          <Button
            title="Take a Photo"
            onPress={handleTakePhoto}
            variant="outline"
          />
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
    fontSize: 32,
    fontWeight: "bold",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 8,
  },
  heroContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttons: {
    paddingBottom: 24,
  },
});
