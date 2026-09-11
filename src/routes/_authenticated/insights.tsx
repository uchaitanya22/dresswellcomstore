import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ShoppingBag } from "lucide-react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { fetchItems } from "@/lib/data";
import { combinationCount } from "@/lib/stylist";
import { CATEGORY_LABEL, slotOf, type ClothingItem } from "@/lib/wardrobe";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({
    meta: [
      { title: "Wardrobe Insights — DressWell" },
      { name: "description", content: "See what your wardrobe covers and which versatile essentials are missing." },
      { property: "og:title", content: "Wardrobe Insights — DressWell" },
      { property: "og:description", content: "See what your wardrobe covers and which versatile essentials are missing." },
    ],
  }),
  component: Insights,
});

const ESSENTIALS: { category: string; color: string; label: string }[] = [
  { category: "chinos", color: "beige", label: "beige chinos" },
  { category: "shirt", color: "white", label: "a white shirt" },
  { category: "t-shirt", color: "black", label: "a black tee" },
  { category: "jeans", color: "navy", label: "dark denim jeans" },
  { category: "sneakers", color: "white", label: "white sneakers" },
  { category: "formal-shoes", color: "brown", label: "brown formal shoes" },
  { category: "blazer", color: "navy", label: "a navy blazer" },
];

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="font-display mt-1 text-3xl">{value}</p>
    </Card>
  );
}

function Insights() {
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of items) map.set(i.category, (map.get(i.category) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const worn = useMemo(() => [...items].sort((a, b) => b.times_worn - a.times_worn), [items]);
  const combos = combinationCount(items);

  const suggestions = useMemo(() => {
    const out: string[] = [];
    for (const e of ESSENTIALS) {
      const has = items.some((i: ClothingItem) => i.category === e.category && i.primary_color === e.color);
      if (has) continue;
      const slot = slotOf(e.category);
      const tops = items.filter((i) => slotOf(i.category) === "top").length;
      const bottoms = items.filter((i) => slotOf(i.category) === "bottom").length;
      const shoes = items.filter((i) => slotOf(i.category) === "footwear").length;
      const gain =
        slot === "top" ? bottoms * shoes : slot === "bottom" ? tops * shoes : slot === "footwear" ? tops * bottoms : 0;
      if (gain > 0) out.push(`Adding ${e.label} creates ${gain}+ new combinations.`);
      else out.push(`Adding ${e.label} would round out your ${slot} options.`);
    }
    return out.slice(0, 5);
  }, [items]);

  return (
    <AppShell>
      <PageHeader title="Wardrobe insights" description="What your closet covers — and what it's missing." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total items" value={items.length} />
        <Stat label="Categories" value={byCategory.length} />
        <Stat label="Possible outfits" value={combos} />
        <Stat label="Times worn" value={items.reduce((n, i) => n + i.times_worn, 0)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-xl">Items by category</h2>
          <div className="mt-4 space-y-2">
            {byCategory.length === 0 && <p className="text-muted-foreground">No items yet.</p>}
            {byCategory.map(([cat, n]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="w-32 shrink-0 text-sm">{CATEGORY_LABEL[cat] ?? cat}</span>
                <div className="h-2 flex-1 rounded-full bg-muted">
                  <div
                    className="bg-gold h-2 rounded-full"
                    style={{ width: `${Math.round((n / (byCategory[0]?.[1] ?? 1)) * 100)}%` }}
                  />
                </div>
                <span className="w-6 text-right text-sm tabular-nums">{n}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-xl">Most & least worn</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-eyebrow text-muted-foreground">Most worn</p>
              <ul className="mt-2 space-y-1 text-sm">
                {worn.slice(0, 5).map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span className="truncate">{i.name}</span>
                    <span className="tabular-nums text-muted-foreground">{i.times_worn}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-eyebrow text-muted-foreground">Least worn</p>
              <ul className="mt-2 space-y-1 text-sm">
                {[...worn]
                  .reverse()
                  .slice(0, 5)
                  .map((i) => (
                    <li key={i.id} className="flex justify-between gap-2">
                      <span className="truncate">{i.name}</span>
                      <span className="tabular-nums text-muted-foreground">{i.times_worn}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="font-display flex items-center gap-2 text-xl">
          <ShoppingBag className="text-gold h-5 w-5" /> Smart shopping
        </h2>
        {suggestions.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Your essentials are covered — nice work.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {suggestions.map((s) => (
              <li key={s} className="rounded-md bg-muted/60 px-3 py-2">
                {s}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AppShell>
  );
}
