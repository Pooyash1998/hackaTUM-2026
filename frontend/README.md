# Mzee frontend

Next.js 16 (App Router) + TypeScript + Tailwind v4, bold violet design system (see .claude/skills/mzee-ui).

```bash
npm install
npm run dev      # http://localhost:3000
npm run format   # prettier, width 100
npm run build    # type-checks
```

Set `NEXT_PUBLIC_API_URL` (see `.env.example`, default `http://localhost:8000`). In dev, if the backend is unreachable, `src/lib/api.ts` falls back to mock data from `src/lib/mock.ts`.

- Glass primitives: `src/components/glass/`, tokens in `src/styles/glass.css`
- Styleguide: http://localhost:3000/styleguide
