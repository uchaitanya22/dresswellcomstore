import { supabase } from "@/integrations/supabase/client";
import type { ClothingItem, Profile } from "./wardrobe";
import { SAMPLE_WARDROBE } from "./sample-wardrobe";

export async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not signed in");
  return data.user.id;
}

export async function fetchProfile(): Promise<Profile | null> {
  const uid = await currentUserId();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (error) throw error;
  if (data) return data as unknown as Profile;
  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .insert({ id: uid })
    .select()
    .single();
  if (insertError) throw insertError;
  return created as unknown as Profile;
}

export async function fetchItems(): Promise<ClothingItem[]> {
  const { data, error } = await supabase
    .from("clothing_items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as ClothingItem[];
}

export async function loadSampleWardrobe() {
  const uid = await currentUserId();
  const rows = SAMPLE_WARDROBE.map((s) => ({ ...s, user_id: uid }));
  const { error } = await supabase.from("clothing_items").insert(rows);
  if (error) throw error;
}

export async function uploadClothingImage(file: File): Promise<string> {
  const uid = await currentUserId();
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("clothing-images").upload(path, file);
  if (error) throw error;
  return `storage:${path}`;
}

export async function resolveImageUrl(value: string | null): Promise<string | null> {
  if (!value) return null;
  if (!value.startsWith("storage:")) return value;
  const path = value.slice("storage:".length);
  const { data, error } = await supabase.storage
    .from("clothing-images")
    .createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export interface OutfitRow {
  id: string;
  top_id: string | null;
  bottom_id: string | null;
  footwear_id: string | null;
  outerwear_id: string | null;
  occasion: string | null;
  style: string | null;
  weather: string | null;
  score: number;
  breakdown: unknown;
  created_at: string;
}

export async function fetchOutfits(): Promise<OutfitRow[]> {
  const { data, error } = await supabase
    .from("outfits")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw error;
  return (data ?? []) as unknown as OutfitRow[];
}

export async function fetchFeedback() {
  const { data, error } = await supabase.from("outfit_feedback").select("*");
  if (error) throw error;
  return (data ?? []) as unknown as {
    id: string;
    outfit_id: string;
    feedback: "like" | "dislike";
  }[];
}

export async function fetchSaved() {
  const { data, error } = await supabase
    .from("saved_outfits")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as { id: string; outfit_id: string; created_at: string }[];
}
