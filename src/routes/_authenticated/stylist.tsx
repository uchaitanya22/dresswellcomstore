import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Sparkles, Shuffle, Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/AppShell";
import { OutfitCard, type OutfitRefinement } from "@/components/OutfitCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchItems, fetchProfile, fetchOutfits, fetchFeedback, resolveImageUrl } from "@/lib/data";
import { refineOutfits } from "@/lib/stylist.functions";
import { buildOutfits, type ScoredOutfit } from "@/lib/stylist";
import { OCCASIONS, STYLES, WEATHERS } from "@/lib/wardrobe";
import { persistOutfit, rateOutfit, bookmarkOutfit } from "@/lib/outfit-actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/stylist")({
  head: () => ({
    meta: [
      { title: "AI Stylist — DressWell" },
      { name: "description", content: "Pick an occasion, style and weather and get scored outfits from your own wardrobe." },
      { property: "og:title", content: "AI Stylist — DressWell" },
      { property: "og:description", content: "Pick an occasion, style and weather and get scored outfits from your own wardrobe." },
    ],
  }),
  component: Stylist,
});

function Selector({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="text-eyebrow mb-2 text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              value === o
                ? "border-foreground bg-foreground text-background"
                : "border-border hover:bg-accent",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Stylist() {
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: fetchProfile });
  const { data: pastOutfits = [] } = useQuery({ queryKey: ["outfits"], queryFn: fetchOutfits });
  const { data: feedback = [] } = useQuery({ queryKey: ["feedback"], queryFn: fetchFeedback });

  const [occasion, setOccasion] = useState("Casual");
  const [style, setStyle] = useState("Smart Casual");
  const [weather, setWeather] = useState("Mild");
  const [offset, setOffset] = useState(0);
  const [status, setStatus] = useState<Record<string, { id?: string; feedback?: "like" | "dislike"; saved?: boolean }>>({});

  const { liked, disliked } = useMemo(() => {
    const likeSet = new Set<string>();
    const dislikeSet = new Set<string>();
    const byId = new Map(pastOutfits.map((o) => [o.id, o]));
    for (const f of feedback) {
      const o = byId.get(f.outfit_id);
      if (!o) continue;
      const ids = [o.top_id, o.bottom_id, o.footwear_id, o.outerwear_id].filter(Boolean) as string[];
      ids.forEach((id) => (f.feedback === "like" ? likeSet : dislikeSet).add(id));
    }
    return { liked: likeSet, disliked: dislikeSet };
  }, [feedback, pastOutfits]);

  const req = { occasion, style, weather };
  const outfits = useMemo(
    () => buildOutfits(items, req, profile, liked, disliked, 12),
    [items, occasion, style, weather, profile, liked, disliked],
  );
  const visible = outfits.slice(offset, offset + 3);

  const [refinements, setRefinements] = useState<Record<string, OutfitRefinement>>({});
  const [refining, setRefining] = useState(false);
  const callRefine = useServerFn(refineOutfits);

  async function describeOutfit(o: ScoredOutfit) {
    const entries: [string, ScoredOutfit["top"] | undefined][] = [
      ["Top", o.top],
      ["Bottom", o.bottom],
      ["Footwear", o.footwear],
      ["Outerwear", o.outerwear],
    ];
    const pieces = [];
    for (const [role, item] of entries) {
      if (!item) continue;
      pieces.push({
        role,
        name: item.name,
        details: [
          item.category,
          item.primary_color,
          item.secondary_color,
          item.pattern,
          item.style,
          (item.season ?? []).join("/"),
        ]
          .filter(Boolean)
          .join(", "),
        imageUrl: await resolveImageUrl(item.image_url),
      });
    }
    return { key: o.key, ruleScore: o.score, pieces };
  }

  async function refineWithAi() {
    if (visible.length === 0) return;
    setRefining(true);
    try {
      const candidates = await Promise.all(visible.map(describeOutfit));
      const preferences = [
        profile?.preferred_styles?.length ? `likes ${profile.preferred_styles.join(", ")}` : "",
        profile?.favorite_colors?.length ? `favourite colours ${profile.favorite_colors.join(", ")}` : "",
        profile?.avoided_colors?.length ? `avoids ${profile.avoided_colors.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("; ") || "no stated preferences";

      const result = await callRefine({
        data: { occasion, style, weather, preferences, candidates },
      });
      if (!result.length) {
        toast.error("The stylist could not review these outfits — try again.");
        return;
      }
      setRefinements((prev) => {
        const next = { ...prev };
        for (const r of result) {
          next[r.key] = { adjustment: r.adjustment, verdict: r.verdict, tip: r.tip };
        }
        return next;
      });
      toast.success("Stylist reviewed your photos");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Stylist review failed");
    } finally {
      setRefining(false);
    }
  }


  async function ensureId(key: string, index: number) {
    const existing = status[key]?.id;
    if (existing) return existing;
    const id = await persistOutfit(visible[index]!, req);
    setStatus((s) => ({ ...s, [key]: { ...s[key], id } }));
    return id;
  }

  async function handleRate(key: string, index: number, value: "like" | "dislike") {
    try {
      const id = await ensureId(key, index);
      await rateOutfit(id, value);
      setStatus((s) => ({ ...s, [key]: { ...s[key], id, feedback: value } }));
      toast.success(value === "like" ? "Noted — more like this" : "Noted — fewer like this");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save feedback");
    }
  }

  async function handleSave(key: string, index: number) {
    try {
      const id = await ensureId(key, index);
      await bookmarkOutfit(id);
      setStatus((s) => ({ ...s, [key]: { ...s[key], id, saved: true } }));
      toast.success("Outfit saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save outfit");
    }
  }

  function surpriseMe() {
    setOccasion(OCCASIONS[Math.floor(Math.random() * OCCASIONS.length)]!);
    setStyle(STYLES[Math.floor(Math.random() * STYLES.length)]!);
    setWeather(WEATHERS[Math.floor(Math.random() * WEATHERS.length)]!);
    setOffset(0);
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="AI Stylist"
        title="What are you dressing for?"
        description="Every suggestion is scored out of 100 and explained, using only clothes you own."
        action={
          <Button variant="outline" onClick={surpriseMe}>
            <Sparkles className="h-4 w-4" /> Surprise me
          </Button>
        }
      />

      <Card className="space-y-5 p-5">
        <Selector label="Occasion" options={OCCASIONS} value={occasion} onChange={(v) => { setOccasion(v); setOffset(0); }} />
        <Selector label="Style" options={STYLES} value={style} onChange={(v) => { setStyle(v); setOffset(0); }} />
        <Selector label="Weather" options={WEATHERS} value={weather} onChange={(v) => { setWeather(v); setOffset(0); }} />
      </Card>

      {outfits.length === 0 ? (
        <Card className="mt-6 p-8 text-center">
          <p className="text-muted-foreground">
            You need at least one top, one bottom and one pair of shoes before the stylist can work.
          </p>
          <Button asChild className="mt-4">
            <Link to="/wardrobe">Go to my wardrobe</Link>
          </Button>
        </Card>
      ) : (
        <>
          <div className="mt-6 space-y-6">
            {visible.map((o, i) => (
              <OutfitCard
                key={o.key}
                outfit={o}
                feedback={status[o.key]?.feedback ?? null}
                saved={status[o.key]?.saved ?? false}
                onLike={() => handleRate(o.key, i, "like")}
                onDislike={() => handleRate(o.key, i, "dislike")}
                onSave={() => handleSave(o.key, i)}
              />
            ))}
          </div>
          {outfits.length > 3 && (
            <div className="mt-6 flex justify-center">
              <Button
                variant="outline"
                onClick={() => setOffset((o) => (o + 3 >= outfits.length ? 0 : o + 3))}
              >
                <Shuffle className="h-4 w-4" /> Show more options
              </Button>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
