export const tokens = {
  color: {
    surface: "#ffffff",
    surfaceAlt: "#f6f6f6",
    ink: "#111111",
    inkMuted: "#666666",
    line: "#e5e5e5",
    accent: "#111111",
    danger: "#b42318",
    success: "#067647"
  },
  type: {
    chrome: 11,
    body: 12,
    title: 14
  },
  space: {
    gutter: 8,
    row: 24,
    radius: 4,
    hairline: 1,
    panel: 16
  },
  ratio: "60/30/10"
} as const;

export type Tokens = typeof tokens;
