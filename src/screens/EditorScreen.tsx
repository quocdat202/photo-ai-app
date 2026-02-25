import { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as MediaLibrary from "expo-media-library";
import Button from "../components/ui/Button";
import LoadingOverlay from "../components/ui/LoadingOverlay";
import WatermarkOverlay from "../components/editor/WatermarkOverlay";
import { RootStackParamList } from "../navigation/types";
import { useProcessImage } from "../hooks/useProcessImage";
import { useEditorStore } from "../stores/useEditorStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { COLORS } from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Alert, TouchableOpacity } from "react-native";

type Route = RouteProp<RootStackParamList, "Editor">;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function EditorScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const { process, isProcessing } = useProcessImage();
  const { processedUri, reset } = useEditorStore();
  const { usageCount, maxFreeUsage, isPremium } = useSubscriptionStore();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      reset();
    };
  }, []);

  const displayUri = processedUri || params.imageUri;

  const handleRemoveBg = () => process(params.imageUri, "removeBg");
  const handleEnhance = () => process(params.imageUri, "enhance");

  const handleSellerTools = () => {
    navigation.navigate("SellerTools", {
      imageUri: processedUri || params.imageUri,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Please allow access to save images.");
        return;
      }
      await MediaLibrary.saveToLibraryAsync(displayUri);
      Alert.alert("Saved!", "Image saved to your gallery.");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editor</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Image Preview */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: displayUri }}
            style={styles.image}
            resizeMode="contain"
          />
          {processedUri && <WatermarkOverlay />}
        </View>

        {/* AI Tools */}
        <Text style={styles.sectionTitle}>AI Tools</Text>
        {!isPremium && (
          <Text style={styles.usageText}>
            {Math.max(0, maxFreeUsage - usageCount)} of {maxFreeUsage} free uses remaining today
          </Text>
        )}
        <View style={styles.toolRow}>
          <Button title="Remove BG" onPress={handleRemoveBg} />
          <View style={{ height: 12 }} />
          <Button title="Enhance" onPress={handleEnhance} variant="secondary" />
        </View>

        {/* Seller Tools */}
        <Text style={styles.sectionTitle}>Create</Text>
        <Button
          title="Seller Tools"
          onPress={handleSellerTools}
          variant="outline"
        />

        {/* Save */}
        <View style={{ height: 16 }} />
        <Button title="Save to Gallery" onPress={handleSave} loading={saving} />
      </ScrollView>

      {isProcessing && <LoadingOverlay message="AI is working..." />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "600",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  imageContainer: {
    position: "relative",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
    marginTop: 24,
    marginBottom: 12,
  },
  usageText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  toolRow: {
    gap: 12,
  },
});
