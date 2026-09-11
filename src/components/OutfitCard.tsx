import { Heart, ThumbsDown, Star } from "lucide-react";
import type { ScoredOutfit } from "@/lib/stylist";
import { ItemImage } from "@/components/ItemImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CATEGORY_LABEL } from "@/lib/wardrobe";
import { cn } from "@/lib/utils";

function Piece({ label, item }: { label: string; item: ScoredOutfit["top"] }) {
  return (
    <div>
      <ItemImage
        value={item.image_url}
        alt={item.name}
        className="aspect-[3/4] w-full rounded-md border border-border/60"
      />
      <p className="text-eyebrow mt-2 text-muted-foreground">{label}</p>
      <p className="text-sm leading-tight font-medium">{item.name}</p>
      <p className="text-xs text-muted-foreground">
        {CATEGORY_LABEL[item.category] ?? item.category} · {item.primary_color}
      </p>
    </div>
  );
}

function Row({ label, points, max, reason }: { label: string; points: number; max?: number; reason: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/50 py-2 last:border-0">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{reason}</p>
      </div>
      <span className="shrink-0 text-sm tabular-nums">
        {points > 0 && max === undefined ? "+" : ""}
        {points}
        {max !== undefined ? `/${max}` : ""}
      </span>
    </div>
  );
}

export interface OutfitRefinement {
  adjustment: number;
  verdict: string;
  tip: string;
}

export function OutfitCard({
  outfit,
  onLike,
  onDislike,
  onSave,
  feedback,
  saved,
  refinement,
}: {
  outfit: ScoredOutfit;
  onLike?: () => void;
  onDislike?: () => void;
  onSave?: () => void;
  feedback?: "like" | "dislike" | null;
  saved?: boolean;
  refinement?: OutfitRefinement | null;
}) {
  const b = outfit.breakdown;
  const finalScore = refinement
    ? Math.max(0, Math.min(100, outfit.score + refinement.adjustment))
    : outfit.score;
  return (
    <Card className="overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <p className="text-eyebrow text-gold">
          {refinement ? "Stylist-reviewed outfit" : "Suggested outfit"}
        </p>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-sm font-semibold tabular-nums",
            finalScore >= 80
              ? "bg-gold text-gold-foreground"
              : finalScore >= 60
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground",
          )}
        >
          {finalScore}/100
        </span>
      </div>

      {refinement && (
        <div className="mt-3 rounded-md border border-gold/40 bg-gold/10 px-4 py-3">
          <p className="text-eyebrow text-gold">Stylist review of your photos</p>
          <p className="mt-1 text-sm">{refinement.verdict}</p>
          {refinement.tip && (
            <p className="mt-1 text-sm text-muted-foreground">Try this: {refinement.tip}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            Rule score {outfit.score} · stylist adjustment{" "}
            {refinement.adjustment > 0 ? "+" : ""}
            {refinement.adjustment}
          </p>
        </div>
      )}

      <div
        className={cn(
          "mt-4 grid gap-3",
          outfit.outerwear ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
        )}
      >
        <Piece label="Top" item={outfit.top} />
        <Piece label="Bottom" item={outfit.bottom} />
        <Piece label="Footwear" item={outfit.footwear} />
        {outfit.outerwear && <Piece label="Outerwear" item={outfit.outerwear} />}
      </div>

      <details className="mt-5 rounded-md bg-muted/60 px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium">Why this outfit?</summary>
        <div className="mt-2">
          <Row label="Colour compatibility" points={b.color.points} max={40} reason={b.color.reason} />
          <Row label="Occasion fit" points={b.occasion.points} max={25} reason={b.occasion.reason} />
          <Row label="Style fit" points={b.style.points} max={20} reason={b.style.reason} />
          <Row label="Weather fit" points={b.weather.points} max={15} reason={b.weather.reason} />
          <Row label="Your preferences" points={b.preference.points} reason={b.preference.reason} />
        </div>
      </details>

      {(onLike || onDislike || onSave) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {onLike && (
            <Button variant={feedback === "like" ? "default" : "outline"} size="sm" onClick={onLike}>
              <Heart className="h-4 w-4" /> Like
            </Button>
          )}
          {onDislike && (
            <Button
              variant={feedback === "dislike" ? "default" : "outline"}
              size="sm"
              onClick={onDislike}
            >
              <ThumbsDown className="h-4 w-4" /> Not for me
            </Button>
          )}
          {onSave && (
            <Button variant={saved ? "default" : "outline"} size="sm" onClick={onSave}>
              <Star className="h-4 w-4" /> {saved ? "Saved" : "Save outfit"}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
