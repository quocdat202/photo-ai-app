import { create } from "zustand";
import { EditorTool } from "../types";

interface EditorState {
  originalUri: string | null;
  processedUri: string | null;
  isProcessing: boolean;
  currentTool: EditorTool;

  setOriginalUri: (uri: string) => void;
  setProcessedUri: (uri: string | null) => void;
  setProcessing: (isProcessing: boolean) => void;
  setCurrentTool: (tool: EditorTool) => void;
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
