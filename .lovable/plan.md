# DressWell — Dress Smarter. Look Better.

A personal digital wardrobe with an AI stylist that builds outfits from clothes you own.

## What gets built

**Backend (Lovable Cloud)**
- Secure sign-up / login with email and password.
- Private data per person: nobody can see anyone else's wardrobe.
- Photo storage for clothing pictures.
- Tables: profiles, clothing items, outfits, outfit feedback, saved outfits.
- A "Load Sample Wardrobe" button that instantly fills an account with realistic tops, bottoms, shoes and jackets (with photos) so the app can be tested in one click.

**Pages**
1. **Landing** — editorial hero with the tagline, preview outfit cards, feature highlights, sign-up call to action.
2. **Sign in / Sign up** + **style onboarding** — pick favourite styles, loved and avoided colours, usual occasions.
3. **Dashboard** — welcome header, "Today's Suggested Outfit" with breakdown, quick actions, wardrobe stats.
4. **My Wardrobe** — image grid, filters (category, colour, style, occasion, season), search, sorting, edit and delete.
5. **Add Clothing** — full form with brand, notes, colours, pattern, tags, and photo upload with instant preview.
6. **AI Stylist** — choose occasion, style and weather, or hit "Surprise Me". Returns a full outfit with a score badge and a plain-English "Why this outfit?" breakdown. Like, dislike and save buttons; feedback nudges future suggestions.
7. **Saved Outfits & History** — bookmarked outfits plus past suggestions and ratings.
8. **Insights & Smart Shopping** — counts by category, most and least used items, possible combination count, and suggestions for missing essentials ("Adding beige chinos creates 8+ new combinations").

## How the outfit score works

100 points, fully transparent:
- Colour harmony — 40 (matching matrix of neutrals, complements, clashes; personal loved/avoided colours adjust it)
- Occasion fit — 25
- Style fit — 20
- Weather fit — 15
Liked items get a small bonus, disliked combinations a penalty.

## Look and feel

Deep charcoal and black, warm cream, subtle gold accents. Refined serif headings against a clean sans body, generous spacing, soft transitions, and a mobile navigation that collapses cleanly.

## Technical notes

- TanStack Start routes: `/`, `/auth`, and gated `_authenticated` routes for onboarding, dashboard, wardrobe, add, stylist, saved, insights.
- Supabase enabled first; one migration creates all tables with grants + RLS scoped to `auth.uid()`, plus a public `clothing-images` storage bucket with owner-scoped write policies.
- Scoring engine is a pure TypeScript module (`src/lib/stylist.ts`) so it is testable and runs instantly client-side.
- Sample wardrobe seeded through an authenticated server function inserting curated Unsplash-backed rows for the current user.
- Each route defines its own head metadata.

## Build order

1. Enable Cloud, run schema + storage migration.
2. Auth + onboarding + protected layout.
3. Wardrobe CRUD and image upload.
4. Scoring engine + AI Stylist page.
5. Dashboard, saved outfits, insights, smart shopping.
6. Landing page and final styling pass.
