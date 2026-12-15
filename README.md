# DressWell AI

Build DressWell — "Dress Smarter. Look Better." A modern fashion-tech personal digital wardrobe and AI outfit recommendation web app.

Core Architecture & Setup:
- Enable Lovable Cloud / Supabase for secure Auth, Postgres Database (with RLS policies per user), and Storage for clothing photos.
- Database tables: profiles (preferred styles, colors, occasions), clothing_items (user_id, name, category, subcategory, primary_color, secondary_color, pattern, style, occasion, season, image_url), outfits (user_id, top_id, bottom_id, footwear_id, outerwear_id, occasion, style, weather, score), outfit_feedback (user_id, outfit_id, feedback: like/dislike), saved_outfits.
- Provide a 1-click "Load Sample Wardrobe" demo button so reviewers and new users can immediately test the recommendation engine with preloaded realistic tops, bottoms, shoes, and outerwear (with curated Unsplash fashion image URLs).

Key Pages & Features:
1. Landing Page: Editorial fashion-tech hero with tagline "Dress Smarter. Look Better.", preview cards, feature highlights, and clear CTA to sign up/login.
2. Auth & Style Onboarding: Email/password authentication, onboarding wizard to set favorite styles, favorite/avoided colors, and preferred occasions.
3. Dashboard: Welcome header, "Today's Suggested Outfit" card with breakdown, quick actions (+ Add Clothing, AI Stylist, My Wardrobe), and wardrobe stats summary.
4. My Wardrobe: Grid of clothing items with high-res image previews, filters (category: T-shirt, shirt, polo, kurta, jacket, hoodie, jeans, chinos, trousers, sneakers, formal shoes, etc., color, style, occasion, season), search, sorting, and full CRUD modal.
5. Add Clothing: Form with name, category, subcategory, primary/secondary colors, pattern, style, occasion tags, season, brand, notes, and image upload with instant preview.
6. AI Stylist (Outfit Recommendation Engine):
   - Selector for Occasion (College, Office, Interview, Casual, Party, Wedding, Date, Travel, Sports), Style (Casual, Formal, Smart Casual, Streetwear, Minimal, Traditional, Sporty), Weather (Hot, Warm, Mild, Cold, Rainy), plus a "Surprise Me" button.
   - Transparent Rule-Based Scoring Engine (100 pts total): Color Compatibility (40 pts) using harmonic color matching matrix, Occasion Compatibility (25 pts), Style Compatibility (20 pts), Weather Compatibility (15 pts).
   - Outfit card output: Top + Bottom + Footwear (+ optional outerwear) with score badge, visual items, and a clear breakdown ("Why this outfit?").
   - Action buttons: Like (❤️), Dislike (👎), and Save Outfit (⭐) with feedback saved to database to influence future score weighting.
7. My Saved Outfits & History: Manage bookmarked outfits and inspect past suggestions and ratings.
8. Wardrobe Insights & Smart Shopping: Analytics on total items by category, most/least worn items, potential combinations count, and rule-based "Smart Shopping" suggestions identifying missing versatile wardrobe essentials (e.g. "Adding beige chinos creates 8+ new combinations").
9. Design & Styling: Premium, minimalist fashion aesthetic using deep charcoal/black, warm off-white/cream, subtle gold/bronze accents, refined typography, smooth transitions, and mobile-friendly responsive navigation.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://dresswellcomstore.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c74b6519-2e7b-43ac-931f-cde329f490b7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
