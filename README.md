# Aura Naturals — scroll-driven chocolate site

React + TypeScript + Tailwind v4 + GSAP ScrollTrigger + three.js + Lenis.

```
npm install
npm run dev
```

## How it works
One pinned stage with a single scrubbed GSAP timeline (`src/App.tsx`). Scenes 2–4 slide up over each other;
the product (`#prod-inner`) is one persistent element that travels through every scene, so it reads as one film.
`src/components/Stage3D.tsx` adds lighting, floating chocolate shards and gold dust. `src/progress.ts` is the shared scroll state.

## Swap in real visuals (all optional — placeholders render until you do)
1. **Product cutout** → `public/assets/product-cutout.png` (transparent PNG, portrait ~5:7).
   Remove a background: `pip install rembg[cli] && rembg i product.png public/assets/product-cutout.png`
2. **Hero / reveal photos** → `public/assets/hero-bg.jpg`, `public/assets/final-bg.jpg`
3. **Scroll videos** (generate in Higgsfield, export mp4):
   `./scripts/make-frames.sh snap.mp4 snap 120` (scene 2) and `./scripts/make-frames.sh make.mp4 make 150` (scene 3)
   Needs `ffmpeg`. Keep `count` in `src/config.ts` equal to the number you pass.
4. **WhatsApp** → set `WHATSAPP_NUMBER` in `src/config.ts`. Footer/contact placeholders are in the same file.

Tip: for the snap video, frame the bar horizontally and centred; the product rotates to horizontal and cross-fades into it.
