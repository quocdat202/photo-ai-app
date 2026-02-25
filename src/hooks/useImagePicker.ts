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
