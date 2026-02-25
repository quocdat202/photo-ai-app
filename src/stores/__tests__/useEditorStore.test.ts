import { useEditorStore } from "../useEditorStore";

describe("useEditorStore", () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
  });

  it("starts with null values", () => {
    const state = useEditorStore.getState();
    expect(state.originalUri).toBeNull();
    expect(state.processedUri).toBeNull();
    expect(state.currentTool).toBeNull();
    expect(state.isProcessing).toBe(false);
  });

  it("sets original URI", () => {
    useEditorStore.getState().setOriginalUri("file://test.png");
    expect(useEditorStore.getState().originalUri).toBe("file://test.png");
  });

  it("sets processed URI", () => {
    useEditorStore.getState().setProcessedUri("file://processed.png");
    expect(useEditorStore.getState().processedUri).toBe("file://processed.png");
  });

  it("sets current tool", () => {
    useEditorStore.getState().setCurrentTool("removeBg");
    expect(useEditorStore.getState().currentTool).toBe("removeBg");
  });

  it("sets processing state", () => {
    useEditorStore.getState().setProcessing(true);
    expect(useEditorStore.getState().isProcessing).toBe(true);
  });

  it("resets all state", () => {
    const store = useEditorStore.getState();
    store.setOriginalUri("file://test.png");
    store.setProcessedUri("file://processed.png");
    store.setCurrentTool("enhance");
    store.setProcessing(true);

    store.reset();

    const resetState = useEditorStore.getState();
    expect(resetState.originalUri).toBeNull();
    expect(resetState.processedUri).toBeNull();
    expect(resetState.currentTool).toBeNull();
    expect(resetState.isProcessing).toBe(false);
  });
});
