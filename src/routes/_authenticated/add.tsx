import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Images } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { currentUserId, uploadClothingImage } from "@/lib/data";
import { compressClothingImage } from "@/lib/image-compression";
import {
  CATEGORIES,
  COLORS,
  COLOR_HEX,
  OCCASIONS,
  PATTERNS,
  SEASONS,
  STYLES,
} from "@/lib/wardrobe";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/add")({
  head: () => ({
    meta: [
      { title: "Add clothing — DressWell" },
      { name: "description", content: "Add a piece to your DressWell wardrobe with a photo and details." },
      { property: "og:title", content: "Add clothing — DressWell" },
      { property: "og:description", content: "Add a piece to your DressWell wardrobe with a photo and details." },
    ],
  }),
  component: AddClothing,
});

function TagPicker({
  options,
  value,
  onChange,
  swatches,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  swatches?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(active ? value.filter((v) => v !== o) : [...value, o])}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs capitalize transition-colors",
              active ? "border-foreground bg-foreground text-background" : "border-border hover:bg-accent",
            )}
          >
            {swatches && (
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: COLOR_HEX[o] }}
              />
            )}
            {o}
          </button>
        );
      })}
    </div>
  );
}

function AddClothing() {
  const navigate = useNavigate();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("t-shirt");
  const [subcategory, setSubcategory] = useState("");
  const [primary, setPrimary] = useState("black");
  const [secondary, setSecondary] = useState("");
  const [pattern, setPattern] = useState("solid");
  const [style, setStyle] = useState("Casual");
  const [occasion, setOccasion] = useState<string[]>([]);
  const [season, setSeason] = useState<string[]>(["All season"]);
  const [brand, setBrand] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function pickFile(f: File | null) {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setPhotoError("Please choose an image file for your clothing photo.");
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const nextPreview = URL.createObjectURL(f);
    previewUrlRef.current = nextPreview;
    setFile(f);
    setPreview(nextPreview);
    setPhotoError(null);
  }

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = "";
    pickFile(selected);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const uid = await currentUserId();
      let image_url: string | null = null;
      if (file) {
        let compressedPhoto: File;
        try {
          compressedPhoto = await compressClothingImage(file);
        } catch {
          const message = "We couldn't prepare that photo. Try choosing a different image.";
          setPhotoError(message);
          toast.error(message);
          return;
        }
        try {
          image_url = await uploadClothingImage(compressedPhoto);
        } catch {
          const message = "We couldn't upload that photo. Check your connection and try again.";
          setPhotoError(message);
          toast.error(message);
          return;
        }
      }
      const { error } = await supabase.from("clothing_items").insert({
        user_id: uid,
        name,
        category,
        subcategory: subcategory || null,
        primary_color: primary,
        secondary_color: secondary || null,
        pattern,
        style,
        occasion,
        season,
        brand: brand || null,
        notes: notes || null,
        image_url,
      });
      if (error) throw error;
      toast.success(`${name} added to your wardrobe`);
      navigate({ to: "/wardrobe" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the item. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Wardrobe"
        title="Add a piece"
        description="The more detail you give, the smarter your outfit scores get."
      />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit min-w-0 p-4 sm:p-5">
          <Label htmlFor="photo">Photo</Label>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" className="min-h-11 w-full" onClick={() => cameraInputRef.current?.click()}>
              <Camera className="h-4 w-4" /> Take Photo
            </Button>
            <Button type="button" variant="outline" className="min-h-11 w-full" onClick={() => galleryInputRef.current?.click()}>
              <Images className="h-4 w-4" /> Choose from Gallery
            </Button>
          </div>
          <div className="mt-3 overflow-hidden rounded-md border border-dashed border-border">
            {preview ? (
              <img src={preview} alt="Clothing photo preview" className="aspect-[3/4] w-full object-cover" />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center text-sm text-muted-foreground">
                No photo yet
              </div>
            )}
          </div>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            aria-label="Take Photo"
            className="sr-only"
            onChange={handlePhotoChange}
            onCancel={() => setPhotoError("No photo was captured. If camera access was denied, allow it in your browser settings or choose a photo from your gallery.")}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            aria-label="Choose from Gallery"
            className="sr-only"
            onChange={handlePhotoChange}
            onCancel={() => setPhotoError("No photo was selected. You can try again whenever you're ready.")}
          />
          {photoError && <p role="alert" className="mt-3 text-sm text-destructive">{photoError}</p>}
        </Card>

        <Card className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Input
                id="subcategory"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="Oxford, slim fit…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primary">Primary colour</Label>
              <select
                id="primary"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm capitalize"
                value={primary}
                onChange={(e) => setPrimary(e.target.value)}
              >
                {COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="secondary">Secondary colour</Label>
              <select
                id="secondary"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm capitalize"
                value={secondary}
                onChange={(e) => setSecondary(e.target.value)}
              >
                <option value="">None</option>
                {COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pattern">Pattern</Label>
              <select
                id="pattern"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm capitalize"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
              >
                {PATTERNS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="style">Style</Label>
              <select
                id="style"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Occasions</Label>
            <TagPicker options={OCCASIONS} value={occasion} onChange={setOccasion} />
          </div>
          <div className="space-y-2">
            <Label>Seasons</Label>
            <TagPicker options={SEASONS} value={season} onChange={setSeason} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Add to wardrobe"}
          </Button>
        </Card>
      </form>
    </AppShell>
  );
}
