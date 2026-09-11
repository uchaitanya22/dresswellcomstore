import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/AppShell";
import { ItemImage } from "@/components/ItemImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { fetchItems } from "@/lib/data";
import { CATEGORIES, CATEGORY_LABEL, COLORS, OCCASIONS, STYLES, type ClothingItem } from "@/lib/wardrobe";

export const Route = createFileRoute("/_authenticated/wardrobe")({
  head: () => ({
    meta: [
      { title: "My Wardrobe — DressWell" },
      { name: "description", content: "Browse, filter and manage every piece in your digital wardrobe." },
      { property: "og:title", content: "My Wardrobe — DressWell" },
      { property: "og:description", content: "Browse, filter and manage every piece in your digital wardrobe." },
    ],
  }),
  component: Wardrobe,
});

const ALL = "All";

function Select({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  label: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-eyebrow text-muted-foreground">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
      >
        {[ALL, ...options].map((o) => (
          <option key={o} value={o}>
            {o === ALL ? `All ${label.toLowerCase()}` : o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Wardrobe() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading } = useQuery({ queryKey: ["items"], queryFn: fetchItems });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [color, setColor] = useState(ALL);
  const [style, setStyle] = useState(ALL);
  const [occasion, setOccasion] = useState(ALL);
  const [sort, setSort] = useState("newest");

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clothing_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Item removed");
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not remove item"),
  });

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((i: ClothingItem) => {
      if (q && !`${i.name} ${i.brand ?? ""} ${i.primary_color}`.toLowerCase().includes(q)) return false;
      if (category !== ALL && i.category !== category) return false;
      if (color !== ALL && i.primary_color !== color) return false;
      if (style !== ALL && i.style !== style) return false;
      if (occasion !== ALL && !(i.occasion ?? []).includes(occasion)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "category") return a.category.localeCompare(b.category);
      return b.created_at.localeCompare(a.created_at);
    });
  }, [items, search, category, color, style, occasion, sort]);

  return (
    <AppShell>
      <PageHeader
        title="My Wardrobe"
        description={`${items.length} piece${items.length === 1 ? "" : "s"} in your digital closet`}
        action={
          <Button asChild>
            <Link to="/add">
              <Plus className="h-4 w-4" /> Add clothing
            </Link>
          </Button>
        }
      />

      <Card className="mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="flex flex-col gap-1 lg:col-span-2">
          <span className="text-eyebrow text-muted-foreground">Search</span>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or brand" />
        </label>
        <Select label="Category" value={category} onChange={setCategory} options={CATEGORIES.map((c) => c.value)} />
        <Select label="Colour" value={color} onChange={setColor} options={COLORS} />
        <Select label="Style" value={style} onChange={setStyle} options={STYLES} />
        <Select label="Occasion" value={occasion} onChange={setOccasion} options={OCCASIONS} />
        <label className="flex flex-col gap-1">
          <span className="text-eyebrow text-muted-foreground">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
            <option value="category">Category</option>
          </select>
        </label>
      </Card>

      {isLoading ? (
        <p className="text-muted-foreground">Loading your wardrobe…</p>
      ) : visible.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-display text-2xl">Nothing here yet</p>
          <p className="mt-2 text-muted-foreground">Add a piece or load the sample wardrobe from your dashboard.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => (
            <Card key={item.id} className="overflow-hidden p-3">
              <ItemImage
                value={item.image_url}
                alt={item.name}
                className="aspect-[3/4] w-full rounded-md border border-border/60"
              />
              <p className="mt-3 text-sm leading-tight font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">
                {CATEGORY_LABEL[item.category] ?? item.category} · {item.primary_color}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.style}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full"
                onClick={() => remove.mutate(item.id)}
                disabled={remove.isPending}
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
