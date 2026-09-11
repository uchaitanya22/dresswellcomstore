import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchProfile, currentUserId } from "@/lib/data";
import { COLORS, OCCASIONS, STYLES, COLOR_HEX } from "@/lib/wardrobe";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Style setup — DressWell" },
      { name: "description", content: "Tell DressWell the styles, colours and occasions you dress for." },
      { property: "og:title", content: "Style setup — DressWell" },
      { property: "og:description", content: "Tell DressWell the styles, colours and occasions you dress for." },
    ],
  }),
  component: Onboarding,
});

function Chips({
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
              "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm capitalize transition-colors",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border hover:bg-accent",
            )}
          >
            {swatches && (
              <span
                className="h-3 w-3 rounded-full border border-black/10"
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

function Onboarding() {
  const navigate = useNavigate();
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: fetchProfile });
  const [styles, setStyles] = useState<string[]>([]);
  const [favColors, setFavColors] = useState<string[]>([]);
  const [avoidColors, setAvoidColors] = useState<string[]>([]);
  const [occasions, setOccasions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setStyles(profile.favorite_styles);
    setFavColors(profile.favorite_colors);
    setAvoidColors(profile.avoided_colors);
    setOccasions(profile.preferred_occasions);
  }, [profile]);

  async function save() {
    setSaving(true);
    try {
      const uid = await currentUserId();
      const { error } = await supabase
        .from("profiles")
        .update({
          favorite_styles: styles,
          favorite_colors: favColors,
          avoided_colors: avoidColors,
          preferred_occasions: occasions,
          onboarded: true,
        })
        .eq("id", uid);
      if (error) throw error;
      toast.success("Style profile saved");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-eyebrow text-gold">Style setup</p>
      <h1 className="mt-2 text-4xl">Let's learn your taste</h1>
      <p className="mt-2 text-muted-foreground">
        This shapes every outfit score. You can change it any time.
      </p>

      <Card className="mt-8 space-y-8 p-6">
        <section>
          <h2 className="text-lg">Favourite styles</h2>
          <div className="mt-3">
            <Chips options={STYLES} value={styles} onChange={setStyles} />
          </div>
        </section>
        <section>
          <h2 className="text-lg">Colours you love</h2>
          <div className="mt-3">
            <Chips options={COLORS} value={favColors} onChange={setFavColors} swatches />
          </div>
        </section>
        <section>
          <h2 className="text-lg">Colours you avoid</h2>
          <div className="mt-3">
            <Chips options={COLORS} value={avoidColors} onChange={setAvoidColors} swatches />
          </div>
        </section>
        <section>
          <h2 className="text-lg">You mostly dress for</h2>
          <div className="mt-3">
            <Chips options={OCCASIONS} value={occasions} onChange={setOccasions} />
          </div>
        </section>
        <div className="flex gap-3">
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save and continue"}
          </Button>
          <Button variant="ghost" onClick={() => navigate({ to: "/dashboard" })}>
            Skip for now
          </Button>
        </div>
      </Card>
    </div>
  );
}
