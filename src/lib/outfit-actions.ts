import { supabase } from "@/integrations/supabase/client";
import { currentUserId } from "./data";
import type { ScoredOutfit, StylistRequest } from "./stylist";
import type { Json } from "@/integrations/supabase/types";

export async function persistOutfit(outfit: ScoredOutfit, req: StylistRequest): Promise<string> {
  const uid = await currentUserId();
  const payload = {
    user_id: uid,
    top_id: outfit.top.id,
    bottom_id: outfit.bottom.id,
    footwear_id: outfit.footwear.id,
    outerwear_id: outfit.outerwear?.id ?? null,
    occasion: req.occasion,
    style: req.style,
    weather: req.weather,
    score: outfit.score,
    breakdown: outfit.breakdown as unknown as NonNullable<Json>,
  };
  const { data, error } = await supabase.from("outfits").insert(payload).select("id").single();
  if (error) throw error;
  return data.id as string;
}

export async function rateOutfit(outfitId: string, feedback: "like" | "dislike") {
  const uid = await currentUserId();
  const { error } = await supabase
    .from("outfit_feedback")
    .upsert({ user_id: uid, outfit_id: outfitId, feedback }, { onConflict: "user_id,outfit_id" });
  if (error) throw error;
}

export async function bookmarkOutfit(outfitId: string) {
  const uid = await currentUserId();
  const { error } = await supabase
    .from("saved_outfits")
    .upsert({ user_id: uid, outfit_id: outfitId }, { onConflict: "user_id,outfit_id" });
  if (error) throw error;
}

export async function removeBookmark(outfitId: string) {
  const { error } = await supabase.from("saved_outfits").delete().eq("outfit_id", outfitId);
  if (error) throw error;
}
