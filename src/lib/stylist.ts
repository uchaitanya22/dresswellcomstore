import { slotOf, type ClothingItem, type Profile } from "./wardrobe";

export interface OutfitPick {
  top: ClothingItem;
  bottom: ClothingItem;
  footwear: ClothingItem;
  outerwear?: ClothingItem;
}

export interface ScoreBreakdown {
  color: { points: number; max: number; reason: string };
  occasion: { points: number; max: number; reason: string };
  style: { points: number; max: number; reason: string };
  weather: { points: number; max: number; reason: string };
  preference: { points: number; reason: string };
}

export interface ScoredOutfit extends OutfitPick {
  score: number;
  breakdown: ScoreBreakdown;
  key: string;
}

export interface StylistRequest {
  occasion: string;
  style: string;
  weather: string;
}

const NEUTRALS = new Set(["black", "white", "grey", "charcoal", "beige", "cream", "navy", "tan"]);

// Harmonic pairs score full marks; clashing pairs get penalised.
const HARMONIC: [string, string][] = [
  ["navy", "white"],
  ["navy", "beige"],
  ["navy", "grey"],
  ["navy", "tan"],
  ["white", "blue"],
  ["white", "black"],
  ["black", "grey"],
  ["black", "white"],
  ["charcoal", "cream"],
  ["olive", "cream"],
  ["olive", "tan"],
  ["olive", "white"],
  ["brown", "cream"],
  ["brown", "light blue"],
  ["maroon", "cream"],
  ["maroon", "navy"],
  ["green", "beige"],
  ["light blue", "navy"],
  ["light blue", "beige"],
  ["pink", "navy"],
  ["yellow", "navy"],
  ["purple", "grey"],
  ["red", "black"],
  ["orange", "navy"],
  ["gold", "black"],
  ["blue", "beige"],
  ["blue", "grey"],
];

const CLASHING: [string, string][] = [
  ["red", "green"],
  ["red", "orange"],
  ["red", "pink"],
  ["orange", "pink"],
  ["purple", "orange"],
  ["green", "purple"],
  ["yellow", "orange"],
  ["brown", "black"],
  ["maroon", "red"],
];

function pairIn(list: [string, string][], a: string, b: string) {
  return list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function pairScore(a?: string | null, b?: string | null): number {
  if (!a || !b) return 0.7;
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x === y) return NEUTRALS.has(x) ? 0.9 : 0.6;
  if (NEUTRALS.has(x) && NEUTRALS.has(y)) return 1;
  if (pairIn(HARMONIC, x, y)) return 1;
  if (pairIn(CLASHING, x, y)) return 0.25;
  if (NEUTRALS.has(x) || NEUTRALS.has(y)) return 0.85;
  return 0.5;
}

const STYLE_NEIGHBOURS: Record<string, string[]> = {
  Casual: ["Smart Casual", "Streetwear", "Minimal", "Sporty"],
  Formal: ["Smart Casual", "Minimal"],
  "Smart Casual": ["Casual", "Formal", "Minimal"],
  Streetwear: ["Casual", "Sporty"],
  Minimal: ["Casual", "Smart Casual", "Formal"],
  Traditional: ["Smart Casual"],
  Sporty: ["Casual", "Streetwear"],
};

const WEATHER_SEASONS: Record<string, string[]> = {
  Hot: ["Summer", "All season"],
  Warm: ["Summer", "Autumn", "All season"],
  Mild: ["Autumn", "All season", "Summer"],
  Cold: ["Winter", "All season"],
  Rainy: ["Monsoon", "All season"],
};

const WARM_CATEGORIES = new Set(["sweater", "coat", "jacket", "hoodie"]);
const LIGHT_CATEGORIES = new Set(["t-shirt", "shorts", "sandals", "polo"]);

export function scoreOutfit(
  pick: OutfitPick,
  req: StylistRequest,
  profile?: Profile | null,
  liked: Set<string> = new Set(),
  disliked: Set<string> = new Set(),
): ScoredOutfit {
  const items = [pick.top, pick.bottom, pick.footwear, ...(pick.outerwear ? [pick.outerwear] : [])];

  // --- Colour compatibility (40) ---
  const pairs: [string, string][] = [
    [pick.top.primary_color, pick.bottom.primary_color],
    [pick.bottom.primary_color, pick.footwear.primary_color],
    [pick.top.primary_color, pick.footwear.primary_color],
  ];
  if (pick.outerwear) pairs.push([pick.outerwear.primary_color, pick.top.primary_color]);
  const colorRatio = pairs.reduce((sum, [a, b]) => sum + pairScore(a, b), 0) / pairs.length;
  let colorPoints = colorRatio * 40;
  const colorNames = items.map((i) => i.primary_color).join(", ");
  let colorReason =
    colorRatio >= 0.95
      ? `${colorNames} is a harmonious palette.`
      : colorRatio >= 0.75
        ? `${colorNames} works well together.`
        : `${colorNames} is a bolder mix.`;

  // Personal colour taste
  const fav = new Set((profile?.favorite_colors ?? []).map((c) => c.toLowerCase()));
  const avoid = new Set((profile?.avoided_colors ?? []).map((c) => c.toLowerCase()));
  let prefPoints = 0;
  const prefNotes: string[] = [];
  for (const item of items) {
    const c = item.primary_color.toLowerCase();
    if (fav.has(c)) {
      prefPoints += 2;
      prefNotes.push(`${c} is a favourite of yours`);
    }
    if (avoid.has(c)) {
      prefPoints -= 4;
      prefNotes.push(`${c} is on your avoid list`);
    }
  }
  const likeHits = items.filter((i) => liked.has(i.id)).length;
  const dislikeHits = items.filter((i) => disliked.has(i.id)).length;
  if (likeHits) {
    prefPoints += likeHits * 1.5;
    prefNotes.push(`${likeHits} piece${likeHits > 1 ? "s" : ""} you've liked before`);
  }
  if (dislikeHits) {
    prefPoints -= dislikeHits * 3;
    prefNotes.push(`${dislikeHits} piece${dislikeHits > 1 ? "s" : ""} you've disliked before`);
  }
  prefPoints = Math.max(-10, Math.min(8, prefPoints));

  // Loud pattern mixing softens colour score
  const loud = items.filter((i) => i.pattern !== "solid" && i.pattern !== "denim").length;
  if (loud >= 2) {
    colorPoints -= 5;
    colorReason += " Two patterned pieces compete a little.";
  }
  colorPoints = Math.max(0, Math.min(40, colorPoints));

  // --- Occasion compatibility (25) ---
  const occHits = items.filter((i) => i.occasion.includes(req.occasion)).length;
  const occPoints = (occHits / items.length) * 25;
  const occReason =
    occHits === items.length
      ? `Every piece is tagged for ${req.occasion}.`
      : occHits === 0
        ? `No piece is tagged for ${req.occasion}.`
        : `${occHits} of ${items.length} pieces suit ${req.occasion}.`;

  // --- Style compatibility (20) ---
  const styleScore =
    items.reduce((sum, i) => {
      if (i.style === req.style) return sum + 1;
      if ((STYLE_NEIGHBOURS[req.style] ?? []).includes(i.style)) return sum + 0.6;
      return sum + 0.15;
    }, 0) / items.length;
  const stylePoints = styleScore * 20;
  const styleReason =
    styleScore >= 0.95
      ? `A clean ${req.style.toLowerCase()} look throughout.`
      : styleScore >= 0.6
        ? `Mostly ${req.style.toLowerCase()}, with a relaxed twist.`
        : `Style mix leans away from ${req.style.toLowerCase()}.`;

  // --- Weather compatibility (15) ---
  const okSeasons = WEATHER_SEASONS[req.weather] ?? ["All season"];
  let weatherScore =
    items.reduce((sum, i) => {
      if (i.season.length === 0) return sum + 0.6;
      return sum + (i.season.some((s) => okSeasons.includes(s)) ? 1 : 0.2);
    }, 0) / items.length;
  if (req.weather === "Hot" && items.some((i) => WARM_CATEGORIES.has(i.category)))
    weatherScore -= 0.35;
  if (req.weather === "Cold" && !pick.outerwear) weatherScore -= 0.25;
  if (req.weather === "Cold" && items.some((i) => LIGHT_CATEGORIES.has(i.category)))
    weatherScore -= 0.15;
  if (req.weather === "Rainy" && pick.footwear.category === "sandals") weatherScore -= 0.2;
  weatherScore = Math.max(0, Math.min(1, weatherScore));
  const weatherPoints = weatherScore * 15;
  const weatherReason =
    weatherScore >= 0.9
      ? `Comfortable in ${req.weather.toLowerCase()} weather.`
      : weatherScore >= 0.6
        ? `Workable in ${req.weather.toLowerCase()} weather.`
        : `Not ideal for ${req.weather.toLowerCase()} weather.`;

  const breakdown: ScoreBreakdown = {
    color: { points: round(colorPoints), max: 40, reason: colorReason },
    occasion: { points: round(occPoints), max: 25, reason: occReason },
    style: { points: round(stylePoints), max: 20, reason: styleReason },
    weather: { points: round(weatherPoints), max: 15, reason: weatherReason },
    preference: {
      points: round(prefPoints),
      reason: prefNotes.length ? prefNotes.join("; ") : "No personal adjustments applied.",
    },
  };

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(colorPoints + occPoints + stylePoints + weatherPoints + prefPoints),
    ),
  );

  return {
    ...pick,
    score,
    breakdown,
    key: [pick.top.id, pick.bottom.id, pick.footwear.id, pick.outerwear?.id ?? "-"].join("|"),
  };
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}

export function buildOutfits(
  items: ClothingItem[],
  req: StylistRequest,
  profile?: Profile | null,
  liked: Set<string> = new Set(),
  disliked: Set<string> = new Set(),
  limit = 12,
): ScoredOutfit[] {
  const tops = items.filter((i) => slotOf(i.category) === "top");
  const bottoms = items.filter((i) => slotOf(i.category) === "bottom");
  const shoes = items.filter((i) => slotOf(i.category) === "footwear");
  const outers = items.filter((i) => slotOf(i.category) === "outerwear");

  const wantsOuter = req.weather === "Cold" || req.weather === "Rainy";
  const results: ScoredOutfit[] = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const footwear of shoes) {
        const base: OutfitPick = { top, bottom, footwear };
        results.push(scoreOutfit(base, req, profile, liked, disliked));
        if (wantsOuter) {
          for (const outerwear of outers) {
            results.push(scoreOutfit({ ...base, outerwear }, req, profile, liked, disliked));
          }
        }
      }
    }
  }

  results.sort((a, b) => b.score - a.score);

  // Keep the list varied: no more than two suggestions sharing the same top.
  const perTop = new Map<string, number>();
  const varied: ScoredOutfit[] = [];
  for (const o of results) {
    const n = perTop.get(o.top.id) ?? 0;
    if (n >= 2) continue;
    perTop.set(o.top.id, n + 1);
    varied.push(o);
    if (varied.length >= limit) break;
  }
  return varied;
}

export function combinationCount(items: ClothingItem[]) {
  const tops = items.filter((i) => slotOf(i.category) === "top").length;
  const bottoms = items.filter((i) => slotOf(i.category) === "bottom").length;
  const shoes = items.filter((i) => slotOf(i.category) === "footwear").length;
  return tops * bottoms * shoes;
}
