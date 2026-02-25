import { useSubscriptionStore } from "../useSubscriptionStore";

describe("useSubscriptionStore", () => {
  beforeEach(() => {
    const store = useSubscriptionStore.getState();
    store.resetUsage();
    store.setPremium(false);
  });

  it("starts with free plan and 0 usage", () => {
    const state = useSubscriptionStore.getState();
    expect(state.isPremium).toBe(false);
    expect(state.planType).toBe("free");
    expect(state.usageCount).toBe(0);
  });

  it("allows feature use when under limit", () => {
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(true);
  });

  it("increments usage count", () => {
    const store = useSubscriptionStore.getState();
    store.incrementUsage();
    expect(useSubscriptionStore.getState().usageCount).toBe(1);
  });

  it("blocks feature use when at limit", () => {
    const store = useSubscriptionStore.getState();
    for (let i = 0; i < store.maxFreeUsage; i++) {
      store.incrementUsage();
    }
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(false);
  });

  it("always allows premium users", () => {
    const store = useSubscriptionStore.getState();
    // Max out free usage
    for (let i = 0; i < store.maxFreeUsage; i++) {
      store.incrementUsage();
    }
    // Set premium
    store.setPremium(true, "monthly");
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(true);
  });

  it("sets premium with correct plan type", () => {
    useSubscriptionStore.getState().setPremium(true, "lifetime");
    const state = useSubscriptionStore.getState();
    expect(state.isPremium).toBe(true);
    expect(state.planType).toBe("lifetime");
  });

  it("resets usage", () => {
    const store = useSubscriptionStore.getState();
    store.incrementUsage();
    store.incrementUsage();
    store.resetUsage();
    expect(useSubscriptionStore.getState().usageCount).toBe(0);
  });

  it("resets usage count on new day", () => {
    const store = useSubscriptionStore.getState();
    store.incrementUsage();
    store.incrementUsage();

    // Simulate a past date
    useSubscriptionStore.setState({ usageDate: "2020-01-01" });

    // canUseFeature should return true (new day)
    expect(useSubscriptionStore.getState().canUseFeature()).toBe(true);

    // incrementUsage on new day should reset count to 1
    store.incrementUsage();
    expect(useSubscriptionStore.getState().usageCount).toBe(1);
  });
});
