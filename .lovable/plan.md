## Direction

Going for **dark + electric cyan** with an **abstract glyph logo** (no Z, no letters). Think Linear / Arc / v0 energy — confident, premium, glowy.

## 1. New logo

Generate a fresh mark at `src/assets/zalif-logo.png` (replaces the gradient Z):

- **Concept:** a glowing orb made of thin concentric rings, with a single bright spark/comet streak slicing diagonally through it leaving a soft glow trail
- **Color:** electric cyan (#00E5FF) on transparent background
- **Vibe:** futuristic, abstract, no letters — works at any size
- Update `src/components/Logo.tsx` shadow from purple to cyan glow

## 2. Theme overhaul (`src/styles.css`)

Switch from light pastel/helium palette to a dark theme:

- **Background:** near-black `oklch(0.14 0.02 250)` with subtle cyan/indigo radial glows in the corners
- **Foreground:** soft white `oklch(0.96 0.01 250)`
- **Cards/popovers:** elevated dark surface `oklch(0.18 0.025 250)` with subtle cyan border
- **Primary accent:** electric cyan `oklch(0.82 0.16 210)` — used for buttons, links, focus rings, the "AI" word in the wordmark
- **Secondary accent:** deep indigo `oklch(0.55 0.22 270)` for variation
- **Borders/inputs:** low-contrast `oklch(0.25 0.02 250)`
- Keep `--helium-*` token names but remap their values so existing components don't break — pink→cyan, violet→indigo, blue→cyan-bright. The `text-helium` gradient becomes a cyan→indigo sweep.
- Replace `.glass` utility to use dark frosted glass (`color-mix(in oklab, white 6%, transparent)` with cyan-tinted border)
- Update body radial-gradient overlays to cyan + indigo on black
- Add a new `.shadow-glow-cyan` utility for buttons/cards

## 3. Component touch-ups

A handful of components hardcode light-mode colors (`text-slate-400`, `bg-white`, etc.) that need to flip:

- `src/routes/index.tsx` — hero, feature cards, testimonial cards, footer
- `src/routes/app.tsx` — workspace shell (already uses dark slate, just verify contrast against new bg)
- `src/routes/auth.tsx`, `src/routes/pricing.tsx`, `src/routes/settings.tsx` — swap `bg-white` cards → `bg-card`, `text-slate-*` → `text-muted-foreground` / `text-foreground`
- Buttons styled with the helium gradient automatically pick up the new cyan→indigo gradient

## 4. QA

After implementation: open `/`, `/auth`, `/pricing`, `/settings`, `/app` in the preview, check contrast and that no white-on-white or invisible text slips through.

## Files to change

- `src/assets/zalif-logo.png` (regenerated)
- `src/components/Logo.tsx` (cyan shadow)
- `src/styles.css` (full token + body overhaul)
- `src/routes/index.tsx`, `auth.tsx`, `pricing.tsx`, `settings.tsx` (color class fixes where hardcoded)

No schema, deps, or routing changes.
