---
name: mzee-ui
description: White, minimal design system for the Mzee web app (Next.js + Tailwind v4), in the style of 21st.dev / shadcn. Use for any frontend UI work in this repo, including new screens, components, buttons, bars, sheets, cards, chips, forms or styling changes, even when the request doesn't mention design.
---

# Mzee UI: white and minimal

Look: 21st.dev / shadcn / Vercel. White background, near-black text, hairline gray borders, almost no shadow, black primary buttons, Geist font, tight letter-spacing on headings. Color only for meaning (success green, danger red). Dark mode is the inverse (black background, white primary).

## Rules

1. **Use the shared primitives** in `frontend/src/components/glass/` (names kept from an earlier glass design): `GlassButton`, `GlassPill`, `GlassBar`, `GlassSheet`, `GlassGroup`, `GlassPanel`, `Surface`. Tokens live in `frontend/src/styles/glass.css`. Don't hand-roll buttons or cards in feature code; add a variant to the primitive instead.
2. **Tokens, not hex.** Use `text-ink`, `text-ink-muted`, `border-line`, `bg-subtle`, `rounded-control` (10px, buttons/inputs), `rounded-glass` (14px, cards/sheets). No raw `#hex`, no `bg-blue-*` style colors in feature code. Green/red only for real state (credits earned, thumbs down, errors).
3. **One primary (black) button per screen.** Everything else is the default white bordered button or a text link.
4. **Hierarchy through type and spacing, not color.** Headings `text-2xl`/`text-3xl font-semibold tracking-tight`; labels `text-sm text-ink-muted`; numbers `tabular-nums`. Generous whitespace, `gap-3` to `gap-6`.
5. **Cards** are `Surface`: white, 1px `border-line`, `rounded-glass`, `p-4`. Lists inside cards use `divide-y divide-line`. No heavy shadows, no gradients.
6. **Chips** are `GlassPill` (rounded-full, small). Selected = black. Static tags use the small static pill or `Tag`.
7. **Bars**: `GlassBar` is full-width, 56px, translucent white with a hairline border, the only blurred element. Top bar `placement="top"`, nav tabs `placement="tabs"` (bottom on mobile, under the top bar on desktop). Page content padding: `pt-20 pb-24 md:pt-32`.
8. **Sheets**: `GlassSheet` (native dialog, bottom sheet on mobile, centered modal on desktop).
9. **Icons**: simple 1.5px stroke line icons (inline SVG, lucide style), `size-4`/`size-5`, `text-ink-muted` unless active.
10. **Accessible**: body text 4.5:1 (`text-ink-muted` #666 on white passes), 44px tap targets on mobile, visible focus ring (2px ink outline), respects reduced motion, reduced transparency and increased contrast (handled in `glass.css`).
11. **Mobile-first**, max content width `max-w-xl` for app screens. Plain words, one main action per screen.

## Review checklist

- [ ] Only primitives and tokens, no raw hex or Tailwind palette colors except green/red for state
- [ ] At most one black primary button on screen
- [ ] Cards are `Surface` with hairline borders, no gradients or big shadows
- [ ] Headings tight and semibold, secondary text `text-ink-muted`
- [ ] Tap targets 44px, focus ring visible, works in dark mode
