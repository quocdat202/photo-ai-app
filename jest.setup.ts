// Mock AsyncStorage with inline implementation
const mockStorage: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    setItem: jest.fn((key: string, value: string) => {
      mockStorage[key] = value;
      return Promise.resolve();
    }),
    getItem: jest.fn((key: string) => Promise.resolve(mockStorage[key] ?? null)),
    removeItem: jest.fn((key: string) => {
      delete mockStorage[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
      return Promise.resolve();
    }),
  },
  __esModule: true,
}));

// Mock Skia
jest.mock("@shopify/react-native-skia", () => ({
  Canvas: "Canvas",
  Fill: "Fill",
  Image: "Image",
  Text: "Text",
  useCanvasRef: jest.fn(() => ({ current: null })),
  useImage: jest.fn(() => null),
  matchFont: jest.fn(() => ({
    measureText: jest.fn(() => ({ width: 100 })),
  })),
}));

// Mock expo-file-system
jest.mock("expo-file-system", () => ({
  cacheDirectory: "/mock-cache/",
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  EncodingType: { Base64: "base64" },
}));

// Mock expo-media-library
jest.mock("expo-media-library", () => ({
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: "granted" })),
  saveToLibraryAsync: jest.fn(),
}));
