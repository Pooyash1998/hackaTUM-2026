---
name: mzee-ui
description: Mzee's bold violet design system (Zenjob-inspired) for the Next.js + Tailwind v4 frontend. Use for any frontend UI work in this repo, including new screens, components, buttons, bars, sheets, cards, chips, forms, login or styling changes, even when the request doesn't mention design.
---

# Mzee UI: bold, warm, violet

Reference: the Zenjob web design system (a youth job marketplace). Confident violet brand, lavender canvas, white cards, pill buttons, pastel category tags, line icons, color-blocked hero panels with soft decorative circles and "+" sparkles, friendly geometric headings. It must feel like a real, funded product, never a plain wireframe.

## Tokens (all in `frontend/src/styles/glass.css`, exposed as Tailwind colors in `globals.css`)

- Brand: `bg-brand` (#7B2FF7), `bg-brand-dark` (#3A1690), `bg-brand-50/100/200` (lavender tints), `text-brand`
- Text: `text-heading` (dark violet, headings), `text-ink` (body), `text-ink-muted`
- Canvas `bg-canvas` (#F7F5FF, page), cards white, `border-line`, `bg-subtle`
- State: `text-success bg-success-bg`, `text-danger bg-danger-bg`
- Category colors: put `data-cat="<category key>"` on an element, then use `bg-cat-bg text-cat-fg` (12 pastel pairs: chat, reading, tech, letters, visit, walk, errands, household, appointment, christmas, evening, event)
- Fonts: headings Outfit (`font-display`, h1 to h3 automatically), body Figtree (`font-sans`)
- Radius: cards `rounded-glass` (20px), buttons and chips `rounded-full`

## Primitives (`frontend/src/components/glass/`, plus `components/Logo.tsx`, `components/LineIcon.tsx`)

- `GlassButton`: pill. Default = violet outline (secondary). `prominent` = solid violet (one per screen), `success`, `danger`. Sizes md/lg, `icon`, `block`, `href`.
- `GlassPill`: chips. Static = lavender tag; clickable = outline, `selected` = solid violet.
- `Surface`: white card with lavender border and soft violet shadow; `strong` = crisp dark outline (use for task/job cards).
- `GlassPanel` variants: `brand` (violet color block, white text, decorative circles), `dark`, `lavender`, `default` (= Surface).
- `GlassBar`: full-width white bars (top, tabs). `GlassSheet`: rounded bottom sheet with violet scrim. `GlassGroup`: segmented control.
- `Logo` / `LogoMark`: use in every top bar and on auth screens. `.deco-plus` class: small "+" sparkle, position absolutely inside brand panels.

## Layout

Real web app, not a phone column. Every role area uses `components/AppShell.tsx`: fixed white sidebar on desktop (logo, role pill, icon nav with badges, footer card), sticky top header with the account menu, content up to `max-w-7xl`. Mobile collapses to a top bar + bottom tabs. Marketplace pages (task board) = filter sidebar (w-72, sticky) + responsive card grid (1 / 2 / 3 columns) + sort + search, like TaskRabbit. Use the width: two-column dashboards, side previews, grids.

## Composition rules

1. Every main screen opens with personality: a `GlassPanel variant="brand"` (or lavender) hero with a big number or greeting, an illustration-like line icon, and 1 to 3 `.deco-plus` sparkles.
2. Task cards follow the Zenjob job card: credits big and bold top-left (`text-3xl font-display font-semibold`), category tag top-right (`data-cat` pastel), title `text-lg font-semibold`, then icon rows (map pin place, calendar date + relative "in 2 days" in small caps muted, clock time + "AFTERNOON"), required-language outline chip.
3. One solid violet button per screen. Secondary actions are violet outline pills or text links.
4. People always have avatars (`Avatar` component, generated illustration or initials on a pastel circle). Never a bare name list.
5. Use line icons (`LineIcon`, 1.5 stroke) in violet inside lavender circles for list items and empty states. Empty states get an icon, a friendly sentence and a button.
6. Numbers: `tabular-nums`, credits always with a coin icon or "credits" label.
7. Spacing generous: page `px-4 md:px-6`, sections `gap-6`, cards `p-4`/`p-5`.
8. Accessible: white on brand passes AA; muted text only on white/canvas; 44px tap targets; focus ring is the lavender outline; respect reduced motion.

## Checklist

- [ ] Uses tokens and primitives, no raw hex in feature code
- [ ] Screen has a hero or clear visual anchor, not just a list
- [ ] Avatars on people, line icons on rows, pastel tags on categories
- [ ] Exactly one solid violet button
- [ ] Looks like a real product at 390px and 1280px
