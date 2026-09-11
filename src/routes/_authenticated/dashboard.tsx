import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { Plus, Sparkles, Shirt, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/AppShell";
import { OutfitCard } from "@/components/OutfitCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchItems, fetchProfile, loadSampleWardrobe } from "@/lib/data";
import { buildOutfits, combinationCount } from "@/lib/stylist";
import { slotOf } from "@/lib/wardrobe";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — DressWell" },
      { name: "description", content: "Today's suggested outfit, wardrobe stats and quick actions." },
      { property: "og:title", content: "Dashboard — DressWell" },
      { property: "og:description", content: "Today's suggested outfit, wardrobe stats and quick actions." },
    ],
  }),
  component: Dashboard,
});

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl">{value}</p>
    </Card>
  );
}

function Dashboard() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: fetchProfile });

  const sample = useMutation({
    mutationFn: loadSampleWardrobe,
    onSuccess: () => {
      toast.success("Sample wardrobe loaded");
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not load samples"),
  });

  const req = {
    occasion: profile?.preferred_occasions[0] ?? "Casual",
    style: profile?.favorite_styles[0] ?? "Smart Casual",
    weather: "Mild",
  };
  const best = useMemo(
    () => buildOutfits(items, req, profile, new Set(), new Set(), 1)[0],
    [items, profile, req.occasion, req.style],
  );

  const counts = {
    tops: items.filter((i) => slotOf(i.category) === "top").length,
    bottoms: items.filter((i) => slotOf(i.category) === "bottom").length,
    shoes: items.filter((i) => slotOf(i.category) === "footwear").length,
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Dashboard"
        title={`Good day${profile?.display_name ? `, ${profile.display_name}` : ""}`}
        description="Here's what your wardrobe suggests right now."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/add">
                <Plus className="h-4 w-4" /> Add clothing
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/stylist">
                <Wand2 className="h-4 w-4" /> AI Stylist
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/wardrobe">
                <Shirt className="h-4 w-4" /> My wardrobe
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total pieces" value={items.length} />
        <Stat label="Tops" value={counts.tops} />
        <Stat label="Bottoms & shoes" value={`${counts.bottoms} / ${counts.shoes}`} />
        <Stat label="Possible outfits" value={combinationCount(items)} />
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-2xl">Today's suggested outfit</h2>
        {isLoading ? (
          <Card className="p-8 text-center text-muted-foreground">Loading your wardrobe…</Card>
        ) : best ? (
          <OutfitCard outfit={best} />
        ) : (
          <Card className="p-8 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-gold" />
            <p className="mt-3 text-muted-foreground">
              Your wardrobe is empty. Load a sample wardrobe to try the stylist instantly, or add
              your own pieces.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button onClick={() => sample.mutate()} disabled={sample.isPending}>
                {sample.isPending ? "Loading…" : "Load sample wardrobe"}
              </Button>
              <Button asChild variant="outline">
                <Link to="/add">Add my own</Link>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
