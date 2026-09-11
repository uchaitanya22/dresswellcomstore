export type Slot = "top" | "bottom" | "footwear" | "outerwear" | "accessory";

export interface ClothingItem {
  id: string;
  user_id: string;
  name: string;
  category: string;
  subcategory: string | null;
  primary_color: string;
  secondary_color: string | null;
  pattern: string;
  style: string;
  occasion: string[];
  season: string[];
  brand: string | null;
  notes: string | null;
  image_url: string | null;
  times_worn: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  favorite_styles: string[];
  favorite_colors: string[];
  avoided_colors: string[];
  preferred_occasions: string[];
  onboarded: boolean;
}

export const CATEGORIES: { value: string; label: string; slot: Slot }[] = [
  { value: "t-shirt", label: "T-shirt", slot: "top" },
  { value: "shirt", label: "Shirt", slot: "top" },
  { value: "polo", label: "Polo", slot: "top" },
  { value: "kurta", label: "Kurta", slot: "top" },
  { value: "sweater", label: "Sweater", slot: "top" },
  { value: "jacket", label: "Jacket", slot: "outerwear" },
  { value: "hoodie", label: "Hoodie", slot: "outerwear" },
  { value: "blazer", label: "Blazer", slot: "outerwear" },
  { value: "coat", label: "Coat", slot: "outerwear" },
  { value: "jeans", label: "Jeans", slot: "bottom" },
  { value: "chinos", label: "Chinos", slot: "bottom" },
  { value: "trousers", label: "Trousers", slot: "bottom" },
  { value: "shorts", label: "Shorts", slot: "bottom" },
  { value: "joggers", label: "Joggers", slot: "bottom" },
  { value: "sneakers", label: "Sneakers", slot: "footwear" },
  { value: "formal-shoes", label: "Formal shoes", slot: "footwear" },
  { value: "loafers", label: "Loafers", slot: "footwear" },
  { value: "boots", label: "Boots", slot: "footwear" },
  { value: "sandals", label: "Sandals", slot: "footwear" },
  { value: "accessory", label: "Accessory", slot: "accessory" },
];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
);

export function slotOf(category: string): Slot {
  return CATEGORIES.find((c) => c.value === category)?.slot ?? "accessory";
}

export const OCCASIONS = [
  "College",
  "Office",
  "Interview",
  "Casual",
  "Party",
  "Wedding",
  "Date",
  "Travel",
  "Sports",
];

export const STYLES = [
  "Casual",
  "Formal",
  "Smart Casual",
  "Streetwear",
  "Minimal",
  "Traditional",
  "Sporty",
];

export const WEATHERS = ["Hot", "Warm", "Mild", "Cold", "Rainy"];

export const SEASONS = ["Summer", "Monsoon", "Autumn", "Winter", "All season"];

export const PATTERNS = ["solid", "striped", "checked", "printed", "textured", "denim"];

export const COLORS = [
  "black",
  "white",
  "grey",
  "charcoal",
  "navy",
  "blue",
  "light blue",
  "beige",
  "cream",
  "brown",
  "tan",
  "olive",
  "green",
  "maroon",
  "red",
  "pink",
  "yellow",
  "orange",
  "purple",
  "gold",
];

export const COLOR_HEX: Record<string, string> = {
  black: "#1b1b1b",
  white: "#fbfaf7",
  grey: "#9a9a9a",
  charcoal: "#3a3a3c",
  navy: "#1f2d4d",
  blue: "#2f5fa8",
  "light blue": "#a8c6e8",
  beige: "#ddcdb2",
  cream: "#f2e8d5",
  brown: "#6b4a32",
  tan: "#b98d5f",
  olive: "#6b6b3a",
  green: "#3f6b4a",
  maroon: "#5e2130",
  red: "#a52a2a",
  pink: "#e0a2b0",
  yellow: "#e6c34a",
  orange: "#d3762f",
  purple: "#5c4177",
  gold: "#c9a227",
};
