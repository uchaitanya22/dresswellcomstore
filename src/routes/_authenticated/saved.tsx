import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { Heart, ThumbsDown, Star } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/AppShell";
import { ItemImage } from "@/components/ItemImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchFeedback, fetchItems, fetchOutfits, fetchSaved, type OutfitRow } from "@/lib/data";
import { removeBookmark } from "@/lib/outfit-actions";
import type { ClothingItem } from "@/lib/wardrobe";

export const Route = createFileRoute("/_authenticated/saved")({
  head: () => ({
    meta: [
      { title: "Saved Outfits — DressWell" },
      { name: "description", content: "Your bookmarked outfits and the history of every suggestion you rated." },
      { property: "og:title", content: "Saved Outfits — DressWell" },
      { property: "og:description", content: "Your bookmarked outfits and the history of every suggestion you rated." },
    ],
  }),
  component: SavedPage,
});

function Thumb({ item }: { item: ClothingItem | undefined }) {
  if (!item) return null;
  return (
    <div className="w-20 shrink-0">
      <ItemImage
        value={item.image_url}
        alt={item.name}
        className="aspect-[3/4] w-full rounded-md border border-border/60"
      />
      <p className="mt-1 truncate text-xs text-muted-foreground">{item.name}</p>
    </div>
  );
}

function SavedPage() {
  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const { data: outfits = [] } = useQuery({ queryKey: ["outfits"], queryFn: fetchOutfits });
  const { data: feedback = [] } = useQuery({ queryKey: ["feedback"], queryFn: fetchFeedback });
  const { data: saved = [] } = useQuery({ queryKey: ["saved"], queryFn: fetchSaved });

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const outfitById = useMemo(() => new Map(outfits.map((o) => [o.id, o])), [outfits]);
  const feedbackById = useMemo(() => new Map(feedback.map((f) => [f.outfit_id, f.feedback])), [feedback]);
  const savedIds = useMemo(() => new Set(saved.map((s) => s.outfit_id)), [saved]);

  const unsave = useMutation({
    mutationFn: removeBookmark,
    onSuccess: () => {
      toast.success("Removed from saved");
      queryClient.invalidateQueries({ queryKey: ["saved"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not remove"),
  });

  const savedOutfits = saved
    .map((s) => outfitById.get(s.outfit_id))
    .filter((o): o is OutfitRow => Boolean(o));

  function Row({ o }: { o: OutfitRow }) {
    const fb = feedbackById.get(o.id);
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-eyebrow text-gold">
              {o.occasion ?? "Any occasion"} · {o.style ?? "Any style"} · {o.weather ?? "Any weather"}
            </p>
            <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold tabular-nums">{o.score}/100</span>
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto">
          <Thumb item={o.top_id ? byId.get(o.top_id) : undefined} />
          <Thumb item={o.bottom_id ? byId.get(o.bottom_id) : undefined} />
          <Thumb item={o.footwear_id ? byId.get(o.footwear_id) : undefined} />
          <Thumb item={o.outerwear_id ? byId.get(o.outerwear_id) : undefined} />
        </div>
        <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
          {fb === "like" && (
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" /> Liked
            </span>
          )}
          {fb === "dislike" && (
            <span className="flex items-center gap-1">
              <ThumbsDown className="h-4 w-4" /> Not for you
            </span>
          )}
          {savedIds.has(o.id) && (
            <Button variant="ghost" size="sm" onClick={() => unsave.mutate(o.id)} disabled={unsave.isPending}>
              <Star className="h-4 w-4" /> Remove from saved
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <AppShell>
      <PageHeader title="Saved outfits & history" description="Your bookmarks and every suggestion you rated." />

      <h2 className="font-display mb-3 text-xl">Saved</h2>
      {savedOutfits.length === 0 ? (
        <Card className="p-6 text-muted-foreground">
          No saved outfits yet — tap the star on any suggestion in the AI Stylist.
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {savedOutfits.map((o) => (
            <Row key={o.id} o={o} />
          ))}
        </div>
      )}

      <h2 className="font-display mt-10 mb-3 text-xl">History</h2>
      {outfits.length === 0 ? (
        <Card className="p-6 text-muted-foreground">No suggestion history yet.</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {outfits.map((o) => (
            <Row key={o.id} o={o} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
