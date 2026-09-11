import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Shirt, BarChart3, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DressWell — Dress Smarter. Look Better." },
      {
        name: "description",
        content:
          "Your digital wardrobe and AI stylist. Catalogue your clothes and get scored outfit suggestions for any occasion, style and weather.",
      },
      { property: "og:title", content: "DressWell — Dress Smarter. Look Better." },
      {
        property: "og:description",
        content: "Your digital wardrobe and AI stylist, with transparent outfit scoring.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const PREVIEWS = [
  {
    src: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=70",
    label: "White oxford shirt",
  },
  {
    src: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=70",
    label: "Dark denim jeans",
  },
  {
    src: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=600&q=70",
    label: "White sneakers",
  },
  {
    src: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=70",
    label: "Navy blazer",
  },
];

const FEATURES = [
  {
    icon: Shirt,
    title: "Your digital wardrobe",
    body: "Photograph every piece once, then filter by category, colour, style, occasion and season in seconds.",
  },
  {
    icon: Sparkles,
    title: "AI stylist with a score",
    body: "Every outfit is scored out of 100 — colour harmony, occasion, style and weather — with a plain-English breakdown.",
  },
  {
    icon: Star,
    title: "Learns what you like",
    body: "Like, skip or save outfits and future suggestions shift towards the pieces you actually wear.",
  },
  {
    icon: BarChart3,
    title: "Insights & smart shopping",
    body: "See what your closet covers and which one essential unlocks the most new combinations.",
  },
];

function Landing() {
  return (
    <div className="bg-background min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <span className="font-display text-xl tracking-tight">
          Dress<span className="text-gold">Well</span>
        </span>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/auth">Get started</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-eyebrow text-gold">Personal wardrobe intelligence</p>
            <h1 className="font-display mt-4 text-5xl leading-[1.05] tracking-tight lg:text-6xl">
              Dress Smarter.
              <br />
              Look Better.
            </h1>
            <p className="text-muted-foreground mt-5 max-w-md text-lg">
              DressWell turns the clothes you already own into outfits worth wearing — scored, explained and
              matched to the occasion, your style and today's weather.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/auth">Create your wardrobe</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/auth">I already have an account</Link>
              </Button>
            </div>
            <p className="text-muted-foreground mt-4 text-sm">
              New here? Load a sample wardrobe in one click and try the stylist instantly.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {PREVIEWS.map((p, i) => (
              <Card key={p.label} className={i % 2 === 1 ? "overflow-hidden p-2 lg:mt-8" : "overflow-hidden p-2"}>
                <img
                  src={p.src}
                  alt={p.label}
                  loading="lazy"
                  className="aspect-[3/4] w-full rounded-md object-cover"
                />
                <p className="text-muted-foreground px-1 py-2 text-xs">{p.label}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="border-border/70 border-t">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="font-display text-3xl">Everything your closet was missing</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <Card key={f.title} className="p-5">
                  <f.icon className="text-gold h-6 w-6" />
                  <h3 className="mt-4 text-base font-medium">{f.title}</h3>
                  <p className="text-muted-foreground mt-2 text-sm">{f.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-border/70 border-t">
          <div className="mx-auto max-w-3xl px-4 py-20 text-center">
            <h2 className="font-display text-4xl">Ready to get dressed faster?</h2>
            <p className="text-muted-foreground mx-auto mt-4 max-w-lg">
              Set up your style profile in under a minute and let DressWell handle the rest.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link to="/auth">Start free</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-border/70 text-muted-foreground border-t py-8 text-center text-sm">
        DressWell — Dress Smarter. Look Better.
      </footer>
    </div>
  );
}
