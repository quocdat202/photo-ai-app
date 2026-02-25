export interface User {
  id: string;
  email: string;
  avatar_url?: string;
  display_name?: string;
}

export type PlanType = "free" | "monthly" | "lifetime";

export type AIFeature = "removeBg" | "enhance" | "sellerTools";

export type EditorTool = "removeBg" | "enhance" | "sellerTools" | null;
