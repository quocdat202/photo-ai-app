import * as FileSystem from "expo-file-system/legacy";
import { apiFetch } from "../api";

export async function enhanceImage(imageUri: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { result } = await apiFetch<{ result: string }>("enhance", {
    image_base64: base64,
  });

  const outputUri = `${FileSystem.cacheDirectory}enhanced_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(outputUri, result, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return outputUri;
}
