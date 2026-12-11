export type Theme = {
  background_color: string;
  text_color: string;
  accent_color: string;
  link_color: string;
  font_family: string;
  background_pattern: string;
  cursor_style: string;
  custom_css: string;
  music_url: string | null;
  // Tarjetas del perfil. Vacío = aspecto por defecto.
  card_color: string;
  card_text_color: string;
  title_color: string;
  title_text_color: string;
  border_color: string;
};

export const PATTERNS = [
  "none", "hearts", "stars", "glitter", "dots", "leopard", "checker", "stripes", "grid",
  "cyber-grid", "scanlines", "circuit",
] as const;

export const FONTS: { label: string; value: string }[] = [
  { label: "Verdana", value: "Verdana, Tahoma, sans-serif" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
  { label: "Courier New", value: '"Courier New", monospace' },
  { label: "Comic Sans", value: '"Comic Sans MS", cursive' },
  { label: "Georgia", value: "Georgia, serif" },
];

export const DEFAULT_THEME: Theme = {
  background_color: "#ffd6ec",
  text_color: "#2a0a3a",
  accent_color: "#ff2bb1",
  link_color: "#1414ff",
  font_family: "Verdana, Tahoma, sans-serif",
  background_pattern: "hearts",
  cursor_style: "default",
  custom_css: "",
  music_url: "",
  card_color: "",
  card_text_color: "",
  title_color: "",
  title_text_color: "",
  border_color: "",
};

// Plantillas rápidas para el editor de perfil.
export const PRESETS: { name: string; theme: Partial<Theme> }[] = [
  { name: "bubblegum", theme: { background_color: "#ffd6ec", text_color: "#2a0a3a", accent_color: "#ff2bb1", link_color: "#1414ff", background_pattern: "hearts", font_family: '"Comic Sans MS", cursive' } },
  { name: "leopard diva", theme: { background_color: "#f6c77b", text_color: "#2b1300", accent_color: "#4a2200", link_color: "#a3004f", background_pattern: "leopard", font_family: "Georgia, serif" } },
];

const pick = (v: unknown, fallback: string) => (typeof v === "string" && v ? v : fallback);

// El backend responde en camelCase; el editor trabaja en snake_case. Aquí se unifican y se rellenan los vacíos.
export function normalizeTheme(raw: any): Theme {
  const r = raw || {};
  return {
    background_color: pick(r.backgroundColor ?? r.background_color, DEFAULT_THEME.background_color),
    text_color: pick(r.textColor ?? r.text_color, DEFAULT_THEME.text_color),
    accent_color: pick(r.accentColor ?? r.accent_color, DEFAULT_THEME.accent_color),
    link_color: pick(r.linkColor ?? r.link_color, DEFAULT_THEME.link_color),
    font_family: pick(r.fontFamily ?? r.font_family, DEFAULT_THEME.font_family),
    background_pattern: pick(r.backgroundPattern ?? r.background_pattern, DEFAULT_THEME.background_pattern),
    cursor_style: pick(r.cursor_style, DEFAULT_THEME.cursor_style),
    custom_css: pick(r.customCss ?? r.custom_css, ""),
    music_url: pick(r.musicUrl ?? r.music_url, ""),
    card_color: pick(r.cardColor ?? r.card_color, ""),
    card_text_color: pick(r.cardTextColor ?? r.card_text_color, ""),
    title_color: pick(r.titleColor ?? r.title_color, ""),
    title_text_color: pick(r.titleTextColor ?? r.title_text_color, ""),
    border_color: pick(r.borderColor ?? r.border_color, ""),
  };
}

export function themePayload(t: Theme) {
  return {
    customCss: t.custom_css || "",
    backgroundPattern: t.background_pattern || "none",
    musicUrl: t.music_url && /^https?:\/\//i.test(t.music_url) ? t.music_url : "",
    backgroundColor: t.background_color,
    textColor: t.text_color,
    accentColor: t.accent_color,
    linkColor: t.link_color,
    fontFamily: t.font_family,
    cardColor: t.card_color || "",
    cardTextColor: t.card_text_color || "",
    titleColor: t.title_color || "",
    titleTextColor: t.title_text_color || "",
    borderColor: t.border_color || "",
  };
}

// Texto oscuro o claro según el brillo del color de fondo, para que siempre se lea.
export function readableOn(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#1b063b";
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#1b063b" : "#ffffff";
}
