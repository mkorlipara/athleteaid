import { REQUIRED_DISCLAIMER } from "@athleteaid/shared";
import { theme } from "./theme";

export { REQUIRED_DISCLAIMER };
export const COLORS = theme.colors;
export const SHADOW = theme.shadow;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
