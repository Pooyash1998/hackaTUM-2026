---
name: liquid-glass-web
description: Apple-style Liquid Glass design system for the Mzee web app (Next.js App Router + Tailwind). Use for any frontend UI work in this repo, including new screens, components, buttons, nav bars, sheets, cards, pills, forms or styling changes, even when the request doesn't mention glass or design.
---

# Liquid Glass for the web (Mzee)

Apple's Liquid Glass is a native iOS/macOS material. Browsers have no native version, so on the web we build it from CSS (`backdrop-filter`, translucent fills, edge highlights) in ONE place and reuse it everywhere. The goal is the Apple look and behaviour, done consistently and accessibly.

## Rules

1. **Glass is for the control layer, not the content.** Use it on the nav bar, tab bar, floating buttons, sheets, toolbars, chips and small overlay cards. Long text, lists of data and forms sit on solid or near-solid surfaces.
2. **Glass needs something behind it.** Every screen has a rich background (the app gradient or a photo) and content scrolls under the glass bars. Glass on a flat white page just looks grey.
3. **Never hand-roll glass inline.** Only use the shared primitives in `frontend/src/components/glass/` and the CSS tokens in `frontend/src/styles/glass.css`. No ad-hoc `backdrop-blur` + `bg-white/10` combinations in feature code. If a variant is missing, add it to the primitives.
4. **Tint means something.** Neutral glass by default. Tint only for state: primary action, selected, destructive, success. One prominent (tinted) button per screen.
5. **Concentric corners.** A child's radius = parent radius minus the padding between them. Pills and buttons are capsules (`rounded-full`); panels use `--glass-radius`.
6. **Group adjacent controls.** Buttons that belong together sit in one glass container (a segmented bar, a toolbar), not as separate floating blobs.
7. **Never nest glass in glass.** A glass button on a glass bar uses the `inner` variant (no second blur).
8. **Accessible by default.** Text on glass meets WCAG AA contrast (4.5:1 for body text). The fallbacks below are mandatory, not optional.
9. **Performance.** At most about 6 blurred elements on screen at once. No `backdrop-filter` on elements that animate their size every frame.

## Tokens and base class

Put this in `frontend/src/styles/glass.css` and import it once in `src/app/layout.tsx`:

```css
:root {
  --glass-radius: 24px;
  --glass-blur: 18px;
  --glass-saturate: 180%;
  --glass-fill: rgba(255, 255, 255, 0.14);
  --glass-fill-strong: rgba(255, 255, 255, 0.24);
  --glass-border: rgba(255, 255, 255, 0.35);
  --glass-highlight: rgba(255, 255, 255, 0.55);
  --glass-shadow: 0 10px 30px rgba(15, 23, 42, 0.18);
  --glass-tint-primary: rgba(10, 132, 255, 0.55);  /* Apple system blue */
  --glass-tint-success: rgba(48, 209, 88, 0.50);
  --glass-tint-danger: rgba(255, 69, 58, 0.55);
  --glass-text: #0b1220;
}

@media (prefers-color-scheme: dark) {
  :root {
    --glass-fill: rgba(30, 30, 36, 0.35);
    --glass-fill-strong: rgba(30, 30, 36, 0.55);
    --glass-border: rgba(255, 255, 255, 0.18);
    --glass-highlight: rgba(255, 255, 255, 0.28);
    --glass-text: #f5f7fb;
  }
}

.glass {
  position: relative;
  background: var(--glass-fill);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),      /* top edge catches light */
    inset 0 -1px 0 rgba(255, 255, 255, 0.06),  /* faint bottom edge */
    var(--glass-shadow);
  color: var(--glass-text);
  isolation: isolate;
}

/* specular sheen: light falling from the top-left */
.glass::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.05) 40%, rgba(255,255,255,0) 60%);
  pointer-events: none;
  z-index: -1;
}

.glass--inner { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 var(--glass-highlight); }
.glass--prominent { background: var(--glass-tint-primary); color: #fff; }
.glass--success { background: var(--glass-tint-success); color: #fff; }
.glass--danger { background: var(--glass-tint-danger); color: #fff; }

/* interactive press: a soft squish, like iOS glass buttons */
.glass--interactive { transition: transform 160ms cubic-bezier(.2,.8,.2,1), background 160ms ease; }
.glass--interactive:hover { background: var(--glass-fill-strong); }
.glass--interactive:active { transform: scale(0.97); }

/* ---- mandatory fallbacks ---- */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgba(245, 247, 251, 0.96); }
}
@media (prefers-reduced-transparency: reduce) {
  .glass { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(245, 247, 251, 0.98); color: #0b1220; }
  .glass::before { display: none; }
}
@media (prefers-contrast: more) {
  .glass { border: 2px solid currentColor; }
}
@media (prefers-reduced-motion: reduce) {
  .glass--interactive { transition: none; }
  .glass--interactive:active { transform: none; }
}
```

## Primitives to build (in `frontend/src/components/glass/`)

| Component | Use | Notes |
| --- | --- | --- |
| `GlassPanel` | Floating card, overlay info | `className="glass"`, props `variant` (`default`, `inner`) |
| `GlassButton` | All buttons | variants `glass` (default), `prominent`, `success`, `danger`; sizes `md`, `lg`; `icon` makes it a circle; always `glass--interactive`; min 44x44 px tap target |
| `GlassPill` | Chips, filters, language tags, segmented options | capsule; `selected` switches to the prominent tint |
| `GlassBar` | Top app bar and bottom tab bar | fixed, content scrolls underneath; bottom bar on mobile, top on desktop |
| `GlassSheet` | Bottom sheets and modals (match details, reward confirm) | slides up, dims the background, focus-trapped |
| `GlassGroup` | Groups related buttons into one shape | one glass container, children use `inner` |

Keep the API small and typed. Mark interactive primitives (`GlassButton`, `GlassSheet`, `GlassPill`) with `"use client"`. Feature code composes these; it never writes `backdrop-filter` itself.

## Background

The app shell renders a soft, warm gradient behind everything so the glass has colour to pick up, for example:

```css
body {
  min-height: 100dvh;
  background:
    radial-gradient(60rem 40rem at 10% -10%, #ffb37a 0%, transparent 60%),
    radial-gradient(50rem 40rem at 110% 10%, #7aa7ff 0%, transparent 55%),
    radial-gradient(40rem 30rem at 50% 120%, #c58bff 0%, transparent 60%),
    #f3efe9;
  background-attachment: fixed;
}
```

## Feedback instead of haptics

Browsers can't fire iOS haptics. `navigator.vibrate` works on Android Chrome only and is ignored elsewhere. Use a tiny `useFeedback()` hook that calls `navigator.vibrate?.(8)` when available and otherwise relies on the visual press state above. Never block an action on it.

## Optional: real refraction (Chromium only)

An SVG `feDisplacementMap` used through `backdrop-filter: url(#glass-refract)` bends the background like real glass, but only Chromium renders it, and Safari ignores it. If added, put it behind a single `refraction` prop on `GlassPanel`, keep it off by default, use it on one hero element at most, and check that the demo browser is Chrome.

## Review checklist

- [ ] No `backdrop-filter`, `backdrop-blur-*` or `bg-white/xx` glass in feature code, only the primitives
- [ ] Glass only on bars, buttons, chips, sheets and small overlays, never on long text
- [ ] At most one prominent button per screen, tint only for real state
- [ ] Body text on glass passes 4.5:1 contrast on the lightest part of the background
- [ ] Looks right with Reduce Transparency, Increase Contrast and Reduce Motion on (macOS: System Settings, Accessibility, Display)
- [ ] Tap targets at least 44x44 px, visible focus ring on every interactive element
- [ ] No more than about 6 blurred elements on screen
