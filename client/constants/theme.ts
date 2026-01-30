import { Platform } from "react-native";

const primaryBlue = "#1A73E8";
const tintColorLight = primaryBlue;
const tintColorDark = "#4A9AF8";

export const Colors = {
  light: {
    text: "#202124",
    textSecondary: "#5F6368",
    buttonText: "#FFFFFF",
    tabIconDefault: "#5F6368",
    tabIconSelected: tintColorLight,
    link: primaryBlue,
    primary: primaryBlue,
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F8F9FA",
    backgroundSecondary: "#F1F3F4",
    backgroundTertiary: "#E8EAED",
    surface: "#F8F9FA",
    border: "#DADCE0",
    success: "#34A853",
    warning: "#FBBC04",
    error: "#EA4335",
  },
  dark: {
    text: "#E8EAED",
    textSecondary: "#9AA0A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9AA0A6",
    tabIconSelected: tintColorDark,
    link: tintColorDark,
    primary: tintColorDark,
    backgroundRoot: "#121212",
    backgroundDefault: "#1E1E1E",
    backgroundSecondary: "#2D2D2D",
    backgroundTertiary: "#3C3C3C",
    surface: "#1E1E1E",
    border: "#3C3C3C",
    success: "#34A853",
    warning: "#FBBC04",
    error: "#EA4335",
  },
};

export const CategoryColors = {
  business: "#0F9D58",
  technology: "#7C4DFF",
  sports: "#F57C00",
  entertainment: "#E91E63",
  health: "#00BCD4",
  science: "#5E35B1",
  general: "#757575",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  hero: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "700" as const,
  },
  h1: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "500" as const,
  },
  link: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  featured: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
