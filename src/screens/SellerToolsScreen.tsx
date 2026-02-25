import { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system/legacy";
import {
  Canvas,
  Image as SkiaImage,
  Fill,
  Text as SkiaText,
  useCanvasRef,
  useImage,
  matchFont,
} from "@shopify/react-native-skia";
import Button from "../components/ui/Button";
import { RootStackParamList } from "../navigation/types";
import { COLORS } from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CANVAS_PADDING = 32;
const PREVIEW_WIDTH = SCREEN_WIDTH - CANVAS_PADDING;

const BACKGROUND_COLORS = [
  "#FFFFFF", "#F8F9FA", "#FFE066", "#FF6B6B",
  "#22C55E", "#339AF0", "#000000", "#CC5DE8",
];

const TEXT_COLORS = [
  "#000000", "#FFFFFF", "#FF6B6B", "#22C55E", "#339AF0", "#CC5DE8",
];

const CANVAS_PRESETS = [
  { label: "1:1 Square", w: 1080, h: 1080 },
  { label: "4:5 Portrait", w: 1080, h: 1350 },
  { label: "16:9 Wide", w: 1920, h: 1080 },
];

type Route = RouteProp<RootStackParamList, "SellerTools">;

export default function SellerToolsScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation();
  const canvasRef = useCanvasRef();
  const skImage = useImage(params.imageUri);

  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [productText, setProductText] = useState("");
  const [textColor, setTextColor] = useState("#000000");
  const [textSize, setTextSize] = useState(32);
  const [canvasPreset, setCanvasPreset] = useState(CANVAS_PRESETS[0]);
  const [exporting, setExporting] = useState(false);

  const previewHeight = PREVIEW_WIDTH * (canvasPreset.h / canvasPreset.w);

  // Calculate image placement (contain fit) within the canvas preview
  const imageLayout = useMemo(() => {
    if (!skImage) return null;

    const imgW = skImage.width();
    const imgH = skImage.height();
    const canvasW = PREVIEW_WIDTH;
    const canvasH = previewHeight;

    // Leave space for text at the bottom
    const textArea = productText ? textSize + 24 : 0;
    const availableH = canvasH - textArea;

    const scale = Math.min(canvasW * 0.85 / imgW, availableH * 0.85 / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = (canvasW - drawW) / 2;
    const drawY = (availableH - drawH) / 2;

    return { x: drawX, y: drawY, width: drawW, height: drawH };
  }, [skImage, PREVIEW_WIDTH, previewHeight, productText, textSize]);

  const font = matchFont({
    fontFamily: "System",
    fontSize: textSize,
    fontWeight: "bold",
    fontStyle: "normal",
  });

  const handleExport = async () => {
    setExporting(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Please allow access to save images.");
        return;
      }

      const snapshot = canvasRef.current?.makeImageSnapshot();
      if (!snapshot) {
        Alert.alert("Error", "Failed to capture canvas.");
        return;
      }

      const base64 = snapshot.encodeToBase64();
      const filePath = `${FileSystem.cacheDirectory}seller_export_${Date.now()}.png`;
      await FileSystem.writeAsStringAsync(filePath, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await MediaLibrary.saveToLibraryAsync(filePath);
      Alert.alert("Exported!", "Image saved to your gallery.");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setExporting(false);
    }
  };

  // Calculate text position (centered horizontally, near the bottom)
  const textX = useMemo(() => {
    if (!productText || !font) return 0;
    const measured = font.measureText(productText);
    return (PREVIEW_WIDTH - measured.width) / 2;
  }, [productText, font, PREVIEW_WIDTH]);

  const textY = previewHeight - 20;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seller Tools</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Skia Canvas Preview */}
        <View style={[styles.canvasContainer, { height: previewHeight }]}>
          <Canvas ref={canvasRef} style={{ width: PREVIEW_WIDTH, height: previewHeight }}>
            <Fill color={bgColor} />

            {skImage && imageLayout && (
              <SkiaImage
                image={skImage}
                fit="contain"
                x={imageLayout.x}
                y={imageLayout.y}
                width={imageLayout.width}
                height={imageLayout.height}
              />
            )}

            {productText && font ? (
              <SkiaText
                text={productText}
                x={textX}
                y={textY}
                font={font}
                color={textColor}
              />
            ) : null}
          </Canvas>
        </View>

        {/* Background Color Picker */}
        <Text style={styles.sectionTitle}>Background</Text>
        <View style={styles.colorRow}>
          {BACKGROUND_COLORS.map((color) => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorSwatch,
                { backgroundColor: color },
                bgColor === color && styles.colorSwatchActive,
              ]}
              onPress={() => setBgColor(color)}
            />
          ))}
        </View>

        {/* Text Color Picker */}
        <Text style={styles.sectionTitle}>Text Color</Text>
        <View style={styles.colorRow}>
          {TEXT_COLORS.map((color) => (
            <TouchableOpacity
              key={`text-${color}`}
              style={[
                styles.colorSwatch,
                { backgroundColor: color },
                textColor === color && styles.colorSwatchActive,
              ]}
              onPress={() => setTextColor(color)}
            />
          ))}
        </View>

        {/* Text Input */}
        <Text style={styles.sectionTitle}>Product Text</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. $29.99 - Limited Offer"
          placeholderTextColor={COLORS.textSecondary}
          value={productText}
          onChangeText={setProductText}
        />

        {/* Text Size Control */}
        <Text style={styles.sectionTitle}>Text Size</Text>
        <View style={styles.sizeRow}>
          <TouchableOpacity onPress={() => setTextSize(Math.max(12, textSize - 2))}>
            <Ionicons name="remove-circle" size={28} color={COLORS.primaryLight} />
          </TouchableOpacity>
          <Text style={styles.sizeLabel}>{textSize}px</Text>
          <TouchableOpacity onPress={() => setTextSize(Math.min(64, textSize + 2))}>
            <Ionicons name="add-circle" size={28} color={COLORS.primaryLight} />
          </TouchableOpacity>
        </View>

        {/* Canvas Size Presets */}
        <Text style={styles.sectionTitle}>Canvas Size</Text>
        <View style={styles.presetRow}>
          {CANVAS_PRESETS.map((preset) => (
            <TouchableOpacity
              key={preset.label}
              style={[
                styles.presetChip,
                canvasPreset.label === preset.label && styles.presetChipActive,
              ]}
              onPress={() => setCanvasPreset(preset)}
            >
              <Text style={styles.presetChipText}>{preset.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Export */}
        <View style={styles.exportButton}>
          <Button title="Export to Gallery" onPress={handleExport} loading={exporting} />
        </View>
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  canvasContainer: {
    width: PREVIEW_WIDTH,
    borderRadius: 16,
    overflow: "hidden",
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 24,
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
  },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  sizeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  sizeLabel: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
    minWidth: 48,
    textAlign: "center",
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  presetChipActive: {
    backgroundColor: COLORS.primary,
  },
  presetChipText: {
    color: COLORS.text,
    fontSize: 12,
  },
  exportButton: {
    marginTop: 32,
  },
});
