# Photo AI App — Step-by-Step Build Guide (2026)

> Build lean. Ship fast. Monetize early. Scale only when validated.

---

## Table of Contents

1. [Project Setup](#1-project-setup)
2. [Navigation](#2-navigation)
3. [State Management](#3-state-management)
4. [UI Foundation](#4-ui-foundation)
5. [Image Picker & Camera](#5-image-picker--camera)
6. [AI Feature: Remove Background](#6-ai-feature-remove-background)
7. [AI Feature: Enhance / Upscale](#7-ai-feature-enhance--upscale)
8. [Seller Tools](#8-seller-tools)
9. [Watermark System](#9-watermark-system)
10. [Backend — Supabase](#10-backend--supabase)
11. [Authentication](#11-authentication)
12. [Payments — RevenueCat](#12-payments--revenuecat)
13. [Testing & QA](#13-testing--qa)
14. [App Store Submission](#14-app-store-submission)
15. [Post-Launch Strategy](#15-post-launch-strategy)

---

## 1. Project Setup

### 1.1 Initialize Expo Project

```bash
npx create-expo-app@latest photo-ai --template blank-typescript
cd photo-ai
```

### 1.2 Install Core Dependencies

```bash
# Navigation
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context

# State management
npx expo install zustand

# UI
npx expo install nativewind tailwindcss

# Image handling
npx expo install expo-image-picker expo-file-system expo-media-library expo-image-manipulator

# Supabase
npx expo install @supabase/supabase-js react-native-url-polyfill @react-native-async-storage/async-storage

# RevenueCat
npx expo install react-native-purchases

# Skia (for seller tools)
npx expo install @shopify/react-native-skia
```

### 1.3 Folder Structure

```
photo-ai/
├── app.json
├── App.tsx                    # Entry point
├── tailwind.config.js
├── babel.config.js
├── src/
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── TabNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── EditorScreen.tsx
│   │   ├── SellerToolsScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── PaywallScreen.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── LoadingOverlay.tsx
│   │   ├── editor/
│   │   │   ├── ImageCanvas.tsx
│   │   │   ├── ToolBar.tsx
│   │   │   └── WatermarkOverlay.tsx
│   │   └── paywall/
│   │       └── PlanCard.tsx
│   ├── stores/
│   │   ├── useAuthStore.ts
│   │   ├── useSubscriptionStore.ts
│   │   └── useEditorStore.ts
│   ├── services/
│   │   ├── supabase.ts
│   │   ├── ai/
│   │   │   ├── removeBg.ts
│   │   │   └── enhance.ts
│   │   ├── revenueCat.ts
│   │   └── api.ts            # API proxy client
│   ├── hooks/
│   │   ├── useImagePicker.ts
│   │   ├── usePremium.ts
│   │   └── useProcessImage.ts
│   ├── utils/
│   │   ├── watermark.ts
│   │   └── imageHelpers.ts
│   ├── constants/
│   │   ├── theme.ts
│   │   └── config.ts
│   └── types/
│       └── index.ts
```

### 1.4 Configure NativeWind

**tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1A3A8A", light: "#2563EB", dark: "#0F2560" },
        secondary: "#3B82F6",
        surface: "#0A1128",
        border: "#1A2744",
      },
    },
  },
  plugins: [],
};
```

**babel.config.js**

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};
```

**global.css** (create `src/global.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Import it in `App.tsx`:

```tsx
import "./src/global.css";
```

---

## 2. Navigation

### 2.1 Define Navigation Types

**src/navigation/types.ts**

```ts
export type RootStackParamList = {
  Main: undefined;
  Editor: { imageUri: string };
  SellerTools: { imageUri: string };
  Paywall: { feature?: string };
};

export type TabParamList = {
  Home: undefined;
  Settings: undefined;
};
```

### 2.2 Tab Navigator

**src/navigation/TabNavigator.tsx**

```tsx
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import HomeScreen from "../screens/HomeScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#1A3A8A",
        tabBarIcon: ({ color, size }) => {
          const iconName = route.name === "Home" ? "home" : "settings";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
```

### 2.3 Root Stack Navigator

**src/navigation/RootNavigator.tsx**

```tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TabNavigator from "./TabNavigator";
import EditorScreen from "../screens/EditorScreen";
import SellerToolsScreen from "../screens/SellerToolsScreen";
import PaywallScreen from "../screens/PaywallScreen";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen
        name="Editor"
        component={EditorScreen}
        options={{ animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="SellerTools"
        component={SellerToolsScreen}
        options={{ animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="Paywall"
        component={PaywallScreen}
        options={{ presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}
```

### 2.4 Wire Up in App.tsx

**App.tsx**

```tsx
import "./src/global.css";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <RootNavigator />
    </NavigationContainer>
  );
}
```

---

## 3. State Management

### 3.1 Auth Store

**src/stores/useAuthStore.ts**

```ts
import { create } from "zustand";

interface User {
  id: string;
  email: string;
  avatar_url?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
}));
```

### 3.2 Subscription Store

**src/stores/useSubscriptionStore.ts**

```ts
import { create } from "zustand";

type PlanType = "free" | "monthly" | "lifetime";

interface SubscriptionState {
  isPremium: boolean;
  planType: PlanType;
  usageCount: number; // free tier daily usage
  maxFreeUsage: number;
  setPremium: (isPremium: boolean, planType?: PlanType) => void;
  incrementUsage: () => void;
  resetUsage: () => void;
  canUseFeature: () => boolean;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  isPremium: false,
  planType: "free",
  usageCount: 0,
  maxFreeUsage: 3, // 3 free uses per day

  setPremium: (isPremium, planType = "free") =>
    set({ isPremium, planType }),

  incrementUsage: () =>
    set((state) => ({ usageCount: state.usageCount + 1 })),

  resetUsage: () => set({ usageCount: 0 }),

  canUseFeature: () => {
    const { isPremium, usageCount, maxFreeUsage } = get();
    return isPremium || usageCount < maxFreeUsage;
  },
}));
```

### 3.3 Editor Store

**src/stores/useEditorStore.ts**

```ts
import { create } from "zustand";

interface EditorState {
  originalUri: string | null;
  processedUri: string | null;
  isProcessing: boolean;
  currentTool: "removeBg" | "enhance" | "sellerTools" | null;

  setOriginalUri: (uri: string) => void;
  setProcessedUri: (uri: string | null) => void;
  setProcessing: (isProcessing: boolean) => void;
  setCurrentTool: (tool: EditorState["currentTool"]) => void;
  reset: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  originalUri: null,
  processedUri: null,
  isProcessing: false,
  currentTool: null,

  setOriginalUri: (uri) => set({ originalUri: uri }),
  setProcessedUri: (uri) => set({ processedUri: uri }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  setCurrentTool: (tool) => set({ currentTool: tool }),
  reset: () =>
    set({
      originalUri: null,
      processedUri: null,
      isProcessing: false,
      currentTool: null,
    }),
}));
```

---

## 4. UI Foundation

### 4.1 Theme Constants

**src/constants/theme.ts**

```ts
export const COLORS = {
  primary: "#1A3A8A",       // Deep navy blue (main accent)
  primaryLight: "#2563EB",  // Brighter blue (hover/active states)
  primaryDark: "#0F2560",   // Darker blue (pressed states)
  secondary: "#3B82F6",     // Light blue (secondary actions)
  background: "#000000",    // Pure black (app background)
  surface: "#0A1128",       // Dark navy (cards, inputs, modals)
  text: "#FFFFFF",          // White (primary text)
  textSecondary: "#94A3B8", // Slate gray (secondary text)
  error: "#EF4444",
  success: "#22C55E",
  border: "#1A2744",        // Dark blue-gray (dividers, borders)
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
```

### 4.2 Reusable Button Component

**src/components/ui/Button.tsx**

```tsx
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
  loading?: boolean;
  disabled?: boolean;
}

export default function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  const baseStyle = "py-4 px-6 rounded-2xl items-center justify-center flex-row";
  const variants = {
    primary: "bg-[#1A3A8A]",
    secondary: "bg-[#00CEC9]",
    outline: "border-2 border-[#1A3A8A] bg-transparent",
  };
  const textVariants = {
    primary: "text-white",
    secondary: "text-white",
    outline: "text-[#1A3A8A]",
  };

  return (
    <TouchableOpacity
      className={`${baseStyle} ${variants[variant]} ${disabled ? "opacity-50" : ""}`}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className={`font-semibold text-base ${textVariants[variant]}`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
```

### 4.3 Loading Overlay

**src/components/ui/LoadingOverlay.tsx**

```tsx
import { View, Text, ActivityIndicator } from "react-native";

interface LoadingOverlayProps {
  message?: string;
}

export default function LoadingOverlay({
  message = "Processing...",
}: LoadingOverlayProps) {
  return (
    <View className="absolute inset-0 bg-black/70 items-center justify-center z-50">
      <View className="bg-[#0A1128] p-8 rounded-3xl items-center">
        <ActivityIndicator size="large" color="#1A3A8A" />
        <Text className="text-white mt-4 text-base">{message}</Text>
      </View>
    </View>
  );
}
```

---

## 5. Image Picker & Camera

### 5.1 Custom Hook

**src/hooks/useImagePicker.ts**

```ts
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

interface PickerOptions {
  allowsEditing?: boolean;
  quality?: number;
}

export function useImagePicker() {
  const pickFromGallery = async (
    options: PickerOptions = {}
  ): Promise<string | null> => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library."
      );
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: options.allowsEditing ?? false,
      quality: options.quality ?? 1,
    });

    if (result.canceled) return null;
    return result.assets[0].uri;
  };

  const takePhoto = async (
    options: PickerOptions = {}
  ): Promise<string | null> => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow access to your camera."
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: options.allowsEditing ?? false,
      quality: options.quality ?? 1,
    });

    if (result.canceled) return null;
    return result.assets[0].uri;
  };

  return { pickFromGallery, takePhoto };
}
```

### 5.2 Home Screen with Image Picker

**src/screens/HomeScreen.tsx**

```tsx
import { View, Text, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useImagePicker } from "../hooks/useImagePicker";
import Button from "../components/ui/Button";
import { RootStackParamList } from "../navigation/types";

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
    <SafeAreaView className="flex-1 bg-[#000000]">
      <View className="flex-1 px-6 pt-8">
        <Text className="text-white text-3xl font-bold">Photo AI</Text>
        <Text className="text-[#94A3B8] text-base mt-2">
          Remove backgrounds, enhance photos, create seller-ready images.
        </Text>

        <View className="flex-1 items-center justify-center">
          <Image
            source={require("../../assets/hero-illustration.png")}
            className="w-64 h-64"
            resizeMode="contain"
          />
        </View>

        <View className="gap-3 pb-6">
          <Button title="Choose from Gallery" onPress={handlePickImage} />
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
```

---

## 6. AI Feature: Remove Background

### 6.1 API Proxy Setup (Supabase Edge Function)

> Never expose API keys in the mobile app. Route all AI API calls through a backend proxy.

**supabase/functions/remove-bg/index.ts**

```ts
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const REMOVEBG_API_KEY = Deno.env.get("REMOVEBG_API_KEY")!;

serve(async (req) => {
  try {
    const { image_base64 } = await req.json();

    const formData = new FormData();
    formData.append("image_file_b64", image_base64);
    formData.append("size", "auto");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": REMOVEBG_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      return new Response(JSON.stringify({ error }), { status: 400 });
    }

    const buffer = await response.arrayBuffer();
    const base64Result = btoa(
      String.fromCharCode(...new Uint8Array(buffer))
    );

    return new Response(
      JSON.stringify({ result: base64Result }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
});
```

Deploy it:

```bash
supabase functions deploy remove-bg --no-verify-jwt
supabase secrets set REMOVEBG_API_KEY=your_api_key_here
```

### 6.2 Client-Side Service

**src/services/ai/removeBg.ts**

```ts
import * as FileSystem from "expo-file-system";
import { supabase } from "../supabase";

const FUNCTION_URL = "https://YOUR_PROJECT.supabase.co/functions/v1/remove-bg";

export async function removeBackground(imageUri: string): Promise<string> {
  // Read the image file as base64
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Get the user's session token
  const { data: { session } } = await supabase.auth.getSession();

  // Call the edge function
  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: JSON.stringify({ image_base64: base64 }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to remove background");
  }

  const { result } = await response.json();

  // Save result to local file system
  const outputUri = `${FileSystem.cacheDirectory}removebg_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(outputUri, result, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return outputUri;
}
```

### 6.3 Processing Hook

**src/hooks/useProcessImage.ts**

```ts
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
```

---

## 7. AI Feature: Enhance / Upscale

### 7.1 Supabase Edge Function

**supabase/functions/enhance/index.ts**

```ts
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN")!;

serve(async (req) => {
  try {
    const { image_base64 } = await req.json();

    const dataUri = `data:image/png;base64,${image_base64}`;

    // Start prediction using Real-ESRGAN model
    const createResponse = await fetch(
      "https://api.replicate.com/v1/predictions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          version:
            "42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b",
          input: {
            image: dataUri,
            scale: 4,
            face_enhance: true,
          },
        }),
      }
    );

    const prediction = await createResponse.json();

    // Poll for result
    let result = prediction;
    while (
      result.status !== "succeeded" &&
      result.status !== "failed"
    ) {
      await new Promise((r) => setTimeout(r, 2000));
      const pollResponse = await fetch(
        `https://api.replicate.com/v1/predictions/${result.id}`,
        {
          headers: {
            Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
          },
        }
      );
      result = await pollResponse.json();
    }

    if (result.status === "failed") {
      return new Response(
        JSON.stringify({ error: "Enhancement failed" }),
        { status: 500 }
      );
    }

    // Fetch the output image and convert to base64
    const imageResponse = await fetch(result.output);
    const buffer = await imageResponse.arrayBuffer();
    const base64Result = btoa(
      String.fromCharCode(...new Uint8Array(buffer))
    );

    return new Response(
      JSON.stringify({ result: base64Result }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
});
```

### 7.2 Client Service

**src/services/ai/enhance.ts**

```ts
import * as FileSystem from "expo-file-system";
import { supabase } from "../supabase";

const FUNCTION_URL = "https://YOUR_PROJECT.supabase.co/functions/v1/enhance";

export async function enhanceImage(imageUri: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { data: { session } } = await supabase.auth.getSession();

  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: JSON.stringify({ image_base64: base64 }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to enhance image");
  }

  const { result } = await response.json();

  const outputUri = `${FileSystem.cacheDirectory}enhanced_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(outputUri, result, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return outputUri;
}
```

---

## 8. Seller Tools

### 8.1 Skia Canvas Component

**src/components/editor/ImageCanvas.tsx**

```tsx
import { useRef, useState } from "react";
import { View, Dimensions } from "react-native";
import {
  Canvas,
  Image as SkiaImage,
  useImage,
  Text as SkiaText,
  useFont,
  Fill,
  Group,
  RoundedRect,
} from "@shopify/react-native-skia";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CANVAS_SIZE = SCREEN_WIDTH - 32;

interface CanvasProps {
  imageUri: string;
  backgroundColor: string;
  text: string;
  textColor: string;
  textSize: number;
  canvasWidth: number;
  canvasHeight: number;
}

export default function ImageCanvas({
  imageUri,
  backgroundColor,
  text,
  textColor,
  textSize,
  canvasWidth,
  canvasHeight,
}: CanvasProps) {
  const image = useImage(imageUri);
  const font = useFont(require("../../../assets/fonts/Inter-Bold.otf"), textSize);

  if (!image || !font) return null;

  // Calculate image position (centered)
  const scale = Math.min(
    (canvasWidth * 0.8) / image.width(),
    (canvasHeight * 0.7) / image.height()
  );
  const imgW = image.width() * scale;
  const imgH = image.height() * scale;
  const imgX = (canvasWidth - imgW) / 2;
  const imgY = (canvasHeight - imgH) / 2 - textSize;

  // Text position (below image)
  const textWidth = font.measureText(text).width;
  const textX = (canvasWidth - textWidth) / 2;
  const textY = imgY + imgH + textSize + 16;

  return (
    <View className="items-center">
      <Canvas style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
        {/* Background */}
        <Fill color={backgroundColor} />

        {/* Product image */}
        <SkiaImage
          image={image}
          x={imgX}
          y={imgY}
          width={imgW}
          height={imgH}
          fit="contain"
        />

        {/* Text label */}
        {text ? (
          <SkiaText
            x={textX}
            y={textY}
            text={text}
            font={font}
            color={textColor}
          />
        ) : null}
      </Canvas>
    </View>
  );
}
```

### 8.2 Seller Tools Screen

**src/screens/SellerToolsScreen.tsx**

```tsx
import { useState, useRef } from "react";
import { View, Text, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, RouteProp } from "@react-navigation/native";
import { makeImageFromView } from "@shopify/react-native-skia";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import ImageCanvas from "../components/editor/ImageCanvas";
import Button from "../components/ui/Button";
import { RootStackParamList } from "../navigation/types";

const BACKGROUND_COLORS = [
  "#FFFFFF", "#F8F9FA", "#FFE066", "#FF6B6B",
  "#22C55E", "#339AF0", "#000000", "#CC5DE8",
];

const CANVAS_PRESETS = [
  { label: "1:1 Square", w: 1080, h: 1080 },
  { label: "4:5 Portrait", w: 1080, h: 1350 },
  { label: "16:9 Wide", w: 1920, h: 1080 },
];

type Route = RouteProp<RootStackParamList, "SellerTools">;

export default function SellerToolsScreen() {
  const { params } = useRoute<Route>();
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [productText, setProductText] = useState("");
  const [textColor, setTextColor] = useState("#000000");
  const [textSize, setTextSize] = useState(32);
  const [canvasPreset, setCanvasPreset] = useState(CANVAS_PRESETS[0]);
  const canvasRef = useRef(null);

  const handleExport = async () => {
    // Export the canvas as an image
    const snapshot = await makeImageFromView(canvasRef);
    if (!snapshot) return;

    const base64 = snapshot.encodeToBase64();
    const uri = `${FileSystem.cacheDirectory}export_${Date.now()}.png`;
    await FileSystem.writeAsStringAsync(uri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await MediaLibrary.saveToLibraryAsync(uri);
    // Show success feedback
  };

  return (
    <SafeAreaView className="flex-1 bg-[#000000]">
      <ScrollView className="flex-1 px-4">
        <Text className="text-white text-xl font-bold mt-4">Seller Tools</Text>

        {/* Canvas Preview */}
        <View ref={canvasRef} collapsable={false} className="mt-4">
          <ImageCanvas
            imageUri={params.imageUri}
            backgroundColor={bgColor}
            text={productText}
            textColor={textColor}
            textSize={textSize}
            canvasWidth={canvasPreset.w}
            canvasHeight={canvasPreset.h}
          />
        </View>

        {/* Background Color Picker */}
        <Text className="text-white text-sm font-semibold mt-6 mb-2">
          Background
        </Text>
        <View className="flex-row gap-2">
          {BACKGROUND_COLORS.map((color) => (
            <View
              key={color}
              className={`w-10 h-10 rounded-full ${
                bgColor === color ? "border-2 border-[#1A3A8A]" : ""
              }`}
              style={{ backgroundColor: color }}
              onTouchEnd={() => setBgColor(color)}
            />
          ))}
        </View>

        {/* Text Input */}
        <Text className="text-white text-sm font-semibold mt-6 mb-2">
          Product Text
        </Text>
        <TextInput
          className="bg-[#0A1128] text-white p-4 rounded-xl"
          placeholder="e.g. $29.99 — Limited Offer"
          placeholderTextColor="#94A3B8"
          value={productText}
          onChangeText={setProductText}
        />

        {/* Canvas Size Presets */}
        <Text className="text-white text-sm font-semibold mt-6 mb-2">
          Canvas Size
        </Text>
        <View className="flex-row gap-2">
          {CANVAS_PRESETS.map((preset) => (
            <View
              key={preset.label}
              className={`px-4 py-2 rounded-full ${
                canvasPreset.label === preset.label
                  ? "bg-[#1A3A8A]"
                  : "bg-[#0A1128]"
              }`}
              onTouchEnd={() => setCanvasPreset(preset)}
            >
              <Text className="text-white text-xs">{preset.label}</Text>
            </View>
          ))}
        </View>

        {/* Export */}
        <View className="mt-8 pb-8">
          <Button title="Export to Gallery" onPress={handleExport} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

---

## 9. Watermark System

### 9.1 Watermark Overlay Component

**src/components/editor/WatermarkOverlay.tsx**

```tsx
import { View, Text, StyleSheet } from "react-native";
import { useSubscriptionStore } from "../../stores/useSubscriptionStore";

export default function WatermarkOverlay() {
  const { isPremium } = useSubscriptionStore();

  if (isPremium) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Diagonal repeated watermark */}
      {Array.from({ length: 5 }).map((_, i) => (
        <Text
          key={i}
          style={[
            styles.watermarkText,
            {
              top: `${15 + i * 20}%`,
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
```

### 9.2 Usage in Editor Screen

**src/screens/EditorScreen.tsx** (key parts)

```tsx
import { View, Image } from "react-native";
import WatermarkOverlay from "../components/editor/WatermarkOverlay";
import { useEditorStore } from "../stores/useEditorStore";

// Inside the component's render:
<View className="relative">
  <Image
    source={{ uri: processedUri || originalUri }}
    className="w-full aspect-square"
    resizeMode="contain"
  />
  {processedUri && <WatermarkOverlay />}
</View>
```

---

## 10. Backend — Supabase

### 10.1 Initialize Supabase Client

**src/services/supabase.ts**

```ts
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://YOUR_PROJECT.supabase.co";
const SUPABASE_ANON_KEY = "your_anon_key_here";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

### 10.2 Database Schema (SQL)

Run these in Supabase SQL Editor:

```sql
-- User profiles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  plan_type TEXT DEFAULT 'free' CHECK (plan_type IN ('free', 'monthly', 'lifetime')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usage tracking
CREATE TABLE usage_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  feature TEXT NOT NULL CHECK (feature IN ('remove_bg', 'enhance', 'seller_tools')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily usage view for rate limiting
CREATE VIEW daily_usage AS
SELECT
  user_id,
  feature,
  COUNT(*) as usage_count,
  DATE(created_at) as usage_date
FROM usage_logs
WHERE DATE(created_at) = CURRENT_DATE
GROUP BY user_id, feature, DATE(created_at);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own usage"
  ON usage_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own usage"
  ON usage_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
```

### 10.3 Storage Bucket

```sql
-- Create a bucket for processed images (optional cloud backup)
INSERT INTO storage.buckets (id, name, public)
VALUES ('processed-images', 'processed-images', false);

CREATE POLICY "Users can upload own images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'processed-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can read own images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'processed-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

---

## 11. Authentication

> **Why Supabase Auth?** It's already in the stack — no extra dependency. Supports Apple Sign In, Google Sign In, email/password, and magic links out of the box. Free tier handles 50,000 MAU.

### 11.1 Strategy

| Method | Platform | Why |
| ------ | -------- | --- |
| **Apple Sign In** | iOS (required), Android | App Store **requires** it if you offer any social login. Fastest UX on iOS. |
| **Google Sign In** | Android (primary), iOS | Most common auth method on Android. Familiar to all users. |
| **Email / Password** | Both | Fallback for users who prefer not to use social accounts. |

**Auth flow:** Social login first (1-tap) → Email as fallback → Auto-create profile on first sign-in via database trigger (already set up in section 10.2).

### 11.2 Install Additional Packages

```bash
# Apple authentication
npx expo install expo-apple-authentication

# Google authentication
npx expo install @react-native-google-signin/google-signin

# Secure token storage (already installed via Supabase setup)
# @react-native-async-storage/async-storage
```

### 11.3 Configure Providers in Supabase Dashboard

1. Go to **Supabase Dashboard → Authentication → Providers**
2. **Apple:**
   - Enable Apple provider
   - Add your Services ID (from Apple Developer Console)
   - Add callback URL: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
3. **Google:**
   - Enable Google provider
   - Create OAuth 2.0 credentials in [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Add Web Client ID + Client Secret to Supabase
   - Add iOS Client ID (for native Google Sign In)
   - Add callback URL: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`

### 11.4 Expo Config Plugin (app.json)

Add to your existing `app.json`:

```json
{
  "expo": {
    "ios": {
      "usesAppleSignIn": true
    },
    "plugins": [
      "expo-apple-authentication",
      [
        "@react-native-google-signin/google-signin",
        {
          "iosUrlScheme": "com.googleusercontent.apps.YOUR_IOS_CLIENT_ID"
        }
      ]
    ]
  }
}
```

### 11.5 Auth Service

**src/services/auth.ts**

```ts
import { supabase } from "./supabase";
import { useAuthStore } from "../stores/useAuthStore";
import * as AppleAuthentication from "expo-apple-authentication";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";

// ─── Initialize Google Sign In ───
GoogleSignin.configure({
  iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
  webClientId: "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",
});

// ─── Apple Sign In ───
export async function signInWithApple() {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });

  if (!credential.identityToken) {
    throw new Error("No identity token from Apple");
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
  });

  if (error) throw error;

  // Apple only returns name on first sign-in, save it
  if (credential.fullName?.givenName) {
    const displayName = [
      credential.fullName.givenName,
      credential.fullName.familyName,
    ]
      .filter(Boolean)
      .join(" ");

    await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", data.user.id);
  }

  return data;
}

// ─── Google Sign In ───
export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const signInResult = await GoogleSignin.signIn();

  const idToken = signInResult?.data?.idToken;
  if (!idToken) {
    throw new Error("No ID token from Google");
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
  });

  if (error) throw error;
  return data;
}

// ─── Email / Password ───
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

// ─── Sign Out ───
export async function signOut() {
  await supabase.auth.signOut();
  useAuthStore.getState().setUser(null);
}

// ─── Auth State Listener (call once in App.tsx) ───
export function initAuthListener() {
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      useAuthStore.getState().setUser({
        id: session.user.id,
        email: session.user.email!,
        avatar_url: session.user.user_metadata?.avatar_url,
      });
    } else {
      useAuthStore.getState().setUser(null);
    }
    useAuthStore.getState().setLoading(false);
  });
}
```

### 11.6 Auth Navigation Guard

Update the root navigator to conditionally show auth or main app screens.

**src/navigation/RootNavigator.tsx** (updated)

```tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuthStore } from "../stores/useAuthStore";
import TabNavigator from "./TabNavigator";
import EditorScreen from "../screens/EditorScreen";
import SellerToolsScreen from "../screens/SellerToolsScreen";
import PaywallScreen from "../screens/PaywallScreen";
import LoginScreen from "../screens/LoginScreen";
import { RootStackParamList } from "./types";
import { ActivityIndicator, View } from "react-native";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#000000] items-center justify-center">
        <ActivityIndicator size="large" color="#1A3A8A" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen
            name="Editor"
            component={EditorScreen}
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="SellerTools"
            component={SellerToolsScreen}
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="Paywall"
            component={PaywallScreen}
            options={{ presentation: "modal" }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
```

### 11.7 Login Screen

**src/screens/LoginScreen.tsx**

```tsx
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as AppleAuthentication from "expo-apple-authentication";
import {
  signInWithApple,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
} from "../services/auth";
import Button from "../components/ui/Button";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
        Alert.alert("Success", "Check your email for the confirmation link.");
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApple = async () => {
    setLoading(true);
    try {
      await signInWithApple();
    } catch (error: any) {
      if (error.code !== "ERR_REQUEST_CANCELED") {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#000000]">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 px-6 justify-center"
      >
        {/* Header */}
        <Text className="text-white text-4xl font-bold text-center">
          Photo AI
        </Text>
        <Text className="text-[#94A3B8] text-base text-center mt-2 mb-10">
          AI-powered photo editing for sellers
        </Text>

        {/* Social Login Buttons */}
        <View className="gap-3 mb-8">
          {Platform.OS === "ios" && (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={
                AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
              }
              buttonStyle={
                AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
              }
              cornerRadius={16}
              style={{ height: 56 }}
              onPress={handleApple}
            />
          )}

          <TouchableOpacity
            className="bg-white py-4 rounded-2xl flex-row items-center justify-center"
            onPress={handleGoogle}
          >
            <Text className="text-[#000000] font-semibold text-base">
              Continue with Google
            </Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View className="flex-row items-center mb-8">
          <View className="flex-1 h-[1px] bg-[#1A2744]" />
          <Text className="text-[#94A3B8] mx-4 text-sm">or</Text>
          <View className="flex-1 h-[1px] bg-[#1A2744]" />
        </View>

        {/* Email / Password */}
        <View className="gap-3 mb-6">
          <TextInput
            className="bg-[#0A1128] text-white p-4 rounded-xl"
            placeholder="Email"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            className="bg-[#0A1128] text-white p-4 rounded-xl"
            placeholder="Password"
            placeholderTextColor="#94A3B8"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Button
          title={isSignUp ? "Create Account" : "Sign In"}
          onPress={handleEmailAuth}
          loading={loading}
        />

        {/* Toggle sign-in / sign-up */}
        <TouchableOpacity
          onPress={() => setIsSignUp(!isSignUp)}
          className="mt-4 items-center"
        >
          <Text className="text-[#94A3B8] text-sm">
            {isSignUp
              ? "Already have an account? Sign In"
              : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
```

### 11.8 Initialize Auth in App.tsx

**App.tsx** (updated)

```tsx
import "./src/global.css";
import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import RootNavigator from "./src/navigation/RootNavigator";
import { initAuthListener } from "./src/services/auth";
import { initRevenueCat } from "./src/services/revenueCat";
import { useAuthStore } from "./src/stores/useAuthStore";

export default function App() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    initAuthListener();
  }, []);

  // Init RevenueCat after user is authenticated
  useEffect(() => {
    if (user) {
      initRevenueCat(user.id);
    }
  }, [user]);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <RootNavigator />
    </NavigationContainer>
  );
}
```

### 11.9 Update Navigation Types

**src/navigation/types.ts** (updated)

```ts
export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Editor: { imageUri: string };
  SellerTools: { imageUri: string };
  Paywall: { feature?: string };
};

export type TabParamList = {
  Home: undefined;
  Settings: undefined;
};
```

### 11.10 Sign Out in Settings Screen

**src/screens/SettingsScreen.tsx** (key part)

```tsx
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signOut } from "../services/auth";
import { useAuthStore } from "../stores/useAuthStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import Button from "../components/ui/Button";

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const { isPremium, planType } = useSubscriptionStore();

  return (
    <SafeAreaView className="flex-1 bg-[#000000]">
      <View className="flex-1 px-6 pt-8">
        <Text className="text-white text-2xl font-bold">Settings</Text>

        {/* User info */}
        <View className="bg-[#0A1128] p-5 rounded-2xl mt-6">
          <Text className="text-white text-base font-semibold">
            {user?.email}
          </Text>
          <Text className="text-[#94A3B8] text-sm mt-1">
            Plan: {isPremium ? planType.toUpperCase() : "FREE"}
          </Text>
        </View>

        {/* Sign out */}
        <View className="mt-auto pb-8">
          <Button
            title="Sign Out"
            onPress={signOut}
            variant="outline"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
```

---

## 12. Payments — RevenueCat

### 12.1 Setup

1. Create an account at [RevenueCat](https://www.revenuecat.com)
2. Add your app (iOS + Android)
3. Configure products in App Store Connect / Google Play Console:
   - `photoai_monthly` — $4.99/month
   - `photoai_lifetime` — $29.99 one-time
4. Add these as products/entitlements in RevenueCat dashboard

### 12.2 Initialize RevenueCat

**src/services/revenueCat.ts**

```ts
import Purchases, {
  PurchasesOffering,
  CustomerInfo,
} from "react-native-purchases";
import { Platform } from "react-native";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";

const API_KEYS = {
  ios: "appl_YOUR_IOS_KEY",
  android: "goog_YOUR_ANDROID_KEY",
};

export async function initRevenueCat(userId?: string) {
  const apiKey = Platform.OS === "ios" ? API_KEYS.ios : API_KEYS.android;

  Purchases.configure({ apiKey, appUserID: userId });

  // Sync subscription state
  const customerInfo = await Purchases.getCustomerInfo();
  syncSubscriptionState(customerInfo);

  // Listen for changes
  Purchases.addCustomerInfoUpdateListener((info) => {
    syncSubscriptionState(info);
  });
}

function syncSubscriptionState(info: CustomerInfo) {
  const isPremium =
    info.entitlements.active["premium"] !== undefined;

  let planType: "free" | "monthly" | "lifetime" = "free";

  if (isPremium) {
    const entitlement = info.entitlements.active["premium"];
    planType = entitlement.productIdentifier.includes("lifetime")
      ? "lifetime"
      : "monthly";
  }

  useSubscriptionStore.getState().setPremium(isPremium, planType);
}

export async function getOfferings(): Promise<PurchasesOffering | null> {
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function purchasePackage(packageId: string) {
  const offerings = await Purchases.getOfferings();
  const pkg = offerings.current?.availablePackages.find(
    (p) => p.identifier === packageId
  );

  if (!pkg) throw new Error("Package not found");

  const { customerInfo } = await Purchases.purchasePackage(pkg);
  syncSubscriptionState(customerInfo);
}

export async function restorePurchases() {
  const customerInfo = await Purchases.restorePurchases();
  syncSubscriptionState(customerInfo);
}
```

### 12.3 Paywall Screen

**src/screens/PaywallScreen.tsx**

```tsx
import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { PurchasesOffering } from "react-native-purchases";
import { getOfferings, purchasePackage, restorePurchases } from "../services/revenueCat";
import Button from "../components/ui/Button";

export default function PaywallScreen() {
  const navigation = useNavigation();
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getOfferings().then(setOffering);
  }, []);

  const handlePurchase = async (packageId: string) => {
    setLoading(true);
    try {
      await purchasePackage(packageId);
      navigation.goBack();
    } catch (error: any) {
      if (!error.userCancelled) {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      await restorePurchases();
      Alert.alert("Success", "Purchases restored!");
      navigation.goBack();
    } catch (error: any) {
      Alert.alert("Error", "No purchases to restore.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#000000]">
      <View className="flex-1 px-6 pt-8">
        {/* Close button */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text className="text-[#94A3B8] text-base">Close</Text>
        </TouchableOpacity>

        {/* Header */}
        <Text className="text-white text-3xl font-bold mt-6">
          Unlock Premium
        </Text>
        <Text className="text-[#94A3B8] text-base mt-2">
          Unlimited background removal, HD exports, and seller tools.
        </Text>

        {/* Features list */}
        <View className="mt-8 gap-4">
          {[
            "Unlimited AI processing",
            "HD exports without watermark",
            "All seller tool templates",
            "Priority support",
          ].map((feature) => (
            <View key={feature} className="flex-row items-center gap-3">
              <Text className="text-[#22C55E] text-lg">✓</Text>
              <Text className="text-white text-base">{feature}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <View className="mt-8 gap-3">
          {offering?.availablePackages.map((pkg) => {
            const isLifetime = pkg.identifier.includes("lifetime");
            return (
              <TouchableOpacity
                key={pkg.identifier}
                className={`p-5 rounded-2xl border-2 ${
                  isLifetime
                    ? "border-[#1A3A8A] bg-[#1A3A8A]/10"
                    : "border-[#1A2744] bg-[#0A1128]"
                }`}
                onPress={() => handlePurchase(pkg.identifier)}
              >
                {isLifetime && (
                  <Text className="text-[#1A3A8A] text-xs font-bold mb-1">
                    BEST VALUE
                  </Text>
                )}
                <Text className="text-white text-lg font-semibold">
                  {pkg.product.title}
                </Text>
                <Text className="text-[#94A3B8] text-sm">
                  {pkg.product.priceString}
                  {!isLifetime && " / month"}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Restore */}
        <TouchableOpacity onPress={handleRestore} className="mt-6 items-center">
          <Text className="text-[#94A3B8] text-sm underline">
            Restore Purchases
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
```

### 12.4 Premium Gating Hook

**src/hooks/usePremium.ts**

```ts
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
```

---

## 13. Testing & QA

### 13.1 Unit Tests with Jest

```bash
npx expo install jest-expo @testing-library/react-native @testing-library/jest-native
```

**jest.config.js**

```js
module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)",
  ],
  setupFilesAfterSetup: ["@testing-library/jest-native/extend-expect"],
};
```

**Example: Store Test**

```ts
// __tests__/stores/useSubscriptionStore.test.ts
import { useSubscriptionStore } from "../../src/stores/useSubscriptionStore";

describe("useSubscriptionStore", () => {
  beforeEach(() => {
    useSubscriptionStore.setState({
      isPremium: false,
      planType: "free",
      usageCount: 0,
    });
  });

  it("should allow feature when under free limit", () => {
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(true);
  });

  it("should block feature when free limit reached", () => {
    useSubscriptionStore.setState({ usageCount: 3 });
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(false);
  });

  it("should always allow premium users", () => {
    useSubscriptionStore.setState({ isPremium: true, usageCount: 100 });
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(true);
  });
});
```

### 13.2 Manual Testing Checklist

```
iOS:
  [ ] Image picker opens and selects correctly
  [ ] Camera launches and captures
  [ ] Remove BG processes and returns result
  [ ] Enhance processes and returns result
  [ ] Watermark appears for free users
  [ ] Watermark hidden for premium users
  [ ] Subscription purchase flow works
  [ ] Restore purchases works
  [ ] Seller tools: text, background, export
  [ ] App handles no-network gracefully
  [ ] Orientation changes handled

Android:
  [ ] Same as iOS checklist above
  [ ] Back button behavior correct
  [ ] Permissions requested properly
  [ ] Different screen sizes tested
```

### 13.3 E2E Tests with Detox (Optional for MVP)

```bash
npm install detox --save-dev
npx detox init
```

Focus E2E tests on the core revenue path:

1. Open app → Pick image → Remove BG → See result with watermark
2. Tap upgrade → See paywall → Purchase → Watermark removed

---

## 14. App Store Submission

### 14.1 Pre-Submission Checklist

```
[ ] App icon (1024x1024 for iOS, 512x512 for Android)
[ ] Splash screen configured in app.json
[ ] Bundle ID set (com.yourcompany.photoai)
[ ] Version + build number set
[ ] Privacy policy URL ready
[ ] Terms of service URL ready
```

### 14.2 app.json Configuration

```json
{
  "expo": {
    "name": "Photo AI",
    "slug": "photo-ai",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0A1128"
    },
    "ios": {
      "bundleIdentifier": "com.yourcompany.photoai",
      "buildNumber": "1",
      "supportsTablet": true,
      "infoPlist": {
        "NSCameraUsageDescription": "Photo AI needs camera access to take photos for editing.",
        "NSPhotoLibraryUsageDescription": "Photo AI needs gallery access to select photos for editing.",
        "NSPhotoLibraryAddUsageDescription": "Photo AI needs permission to save edited photos."
      }
    },
    "android": {
      "package": "com.yourcompany.photoai",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#0A1128"
      },
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    },
    "plugins": [
      "expo-image-picker",
      [
        "expo-media-library",
        { "photosPermission": "Allow Photo AI to save edited images." }
      ]
    ]
  }
}
```

### 14.3 Build & Submit

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure builds
eas build:configure

# Build for iOS
eas build --platform ios --profile production

# Build for Android
eas build --platform android --profile production

# Submit to App Store
eas submit --platform ios

# Submit to Google Play
eas submit --platform android
```

### 14.4 Store Listing Tips

- **Screenshots:** Show before/after of background removal. Show the seller tools in action. Use device frames.
- **Title:** "Photo AI — Remove BG & Edit" (keep it keyword-rich)
- **Subtitle (iOS):** "Background Remover for Sellers"
- **Short Description (Android):** "Remove backgrounds, enhance photos, and create product images with AI."
- **Keywords:** remove background, photo editor, product photography, seller tools, AI photo

---

## 15. Post-Launch Strategy

### 15.1 Analytics Setup

Use **Expo Analytics** or **Mixpanel** to track:

| Event                 | Why It Matters               |
| --------------------- | ---------------------------- |
| `image_picked`        | How many users start editing |
| `remove_bg_completed` | Core feature engagement      |
| `enhance_completed`   | Secondary feature usage      |
| `paywall_shown`       | Conversion funnel entry      |
| `purchase_started`    | Conversion intent            |
| `purchase_completed`  | Revenue                      |
| `export_completed`    | Full funnel completion       |

### 15.2 Key Metrics to Watch

- **Day 1 / Day 7 / Day 30 Retention** — Are users coming back?
- **Free-to-Paid Conversion Rate** — Target 2-5% for a well-optimized paywall
- **ARPU (Average Revenue Per User)** — Track weekly
- **Cost per AI API call** — Monitor closely to maintain margins

### 15.3 Iteration Priorities (Post-MVP)

| Priority | Action                              | Why                              |
| -------- | ----------------------------------- | -------------------------------- |
| 1        | Optimize paywall conversion         | Direct revenue impact            |
| 2        | Add batch processing                | High-value for seller users      |
| 3        | Add more templates in seller tools  | Increases stickiness             |
| 4        | Implement social sharing            | Free acquisition channel         |
| 5        | Add object removal / inpainting     | Feature expansion                |
| 6        | Consider self-hosted AI models      | Only when API costs become high  |

### 15.4 Scaling Decision Tree

```
Monthly Revenue < $500
  → Stay on external APIs
  → Focus on conversion

Monthly Revenue $500 - $2000
  → Negotiate volume pricing with API providers
  → Add caching for repeat operations

Monthly Revenue > $2000
  → Consider self-hosted models on GPU (RunPod, Modal)
  → Evaluate cost per request vs API pricing
  → Hire first part-time contributor
```

---

## Quick Reference: Environment Variables

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # server only

# AI APIs (server-side only, stored in Supabase Secrets)
REMOVEBG_API_KEY=your_remove_bg_key
REPLICATE_API_TOKEN=your_replicate_token

# RevenueCat (in app code)
REVENUECAT_IOS_KEY=appl_xxx
REVENUECAT_ANDROID_KEY=goog_xxx
```

---

## Total Cost Summary (Month 1)

| Item                   | Cost          |
| ---------------------- | ------------- |
| Apple Developer        | $99/year      |
| Google Play Developer  | $25 one-time  |
| Supabase               | $0 (free tier)|
| remove.bg API          | ~$0-50        |
| Replicate API          | ~$0-50        |
| RevenueCat             | $0 (free < $2.5k MRR) |
| EAS Build              | $0 (free tier)|
| **Total (Month 1)**    | **~$25-125**  |

---

> **Remember:** The goal is not to build the perfect app. The goal is to ship a working product, validate demand, and iterate based on real user feedback. Every hour spent over-engineering before launch is an hour wasted.
