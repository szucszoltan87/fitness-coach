# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (Next.js 16 + Turbopack)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npx prisma generate  # Regenerate Prisma client after schema changes
npx prisma migrate dev --name <name>  # Create and apply migration
```

No test runner is configured yet.

## Architecture

FitCoach is a Next.js 16 App Router fitness coaching app. Users complete onboarding, then an AI (GPT-4o) generates personalized weekly training plans. Users log workouts, submit weekly feedback, and the AI adapts future plans accordingly. Plans sync to Notion for mobile access.

### Tech Stack

- **Next.js 16** (App Router, Turbopack, React 19)
- **Prisma 7** with `@prisma/adapter-pg` driver adapter (PostgreSQL)
- **NextAuth 4** with JWT sessions (Google OAuth + Credentials)
- **OpenAI SDK v6** for AI plan generation
- **Tailwind v4** + shadcn/ui + Framer Motion
- **TanStack React Query** for client-side data fetching
- **Notion API** for document sync (OAuth per-user)

### Route Groups

- `(auth)/` — login, register (unauthenticated, centered card layout)
- `(onboarding)/` — 6-step wizard with progress stepper layout
- `(dashboard)/` — all protected pages with sidebar + topbar layout

### Middleware

`src/middleware.ts` uses NextAuth's `withAuth` to gate all protected routes. It checks `token.onboardingComplete` from the JWT to redirect users who haven't finished onboarding. Completed users are blocked from re-entering onboarding.

### Prisma 7 Specifics

- Schema at `prisma/schema.prisma`, datasource URL in `prisma.config.ts` (NOT in schema)
- Generated client at `src/generated/prisma/` — always import from `@/generated/prisma/client`
- Client uses `PrismaPg` adapter from `@prisma/adapter-pg` (required, no `datasourceUrl` option)
- Run `npx prisma generate` after any schema change

### OpenAI SDK v6 Specifics

- `openai.beta.chat.completions.parse()` does NOT exist — use `openai.chat.completions.create()` with `response_format: { type: "json_object" }`
- `zodResponseFormat` from `openai/helpers/zod` does NOT work — parse JSON manually then validate with Zod's `.safeParse()`

### API Route Pattern

All API routes authenticate with:
```typescript
const session = await getServerSession(authOptions);
if (!session?.user?.id) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```
Inputs validated with Zod schemas from `src/lib/validators.ts`.

### AI Plan Generation Pipeline

1. **Context assembly** (`lib/ai/plan-generator.ts`): `buildUserPrompt()` gathers profile, health conditions, last 4 weeks of plans, latest feedback, and personal records
2. **Generation**: GPT-4o called with expert trainer system prompt (temp 0.7, max 4000 tokens, JSON mode)
3. **Validation**: Response parsed as JSON and validated against `AiTrainingPlanSchema` (Zod)
4. **Persistence** (`lib/ai/plan-parser.ts`): `savePlanToDatabase()` deactivates old plans, creates TrainingPlan → TrainingDay[] → PlannedExercise[] in a transaction
5. **Feedback loop**: `lib/ai/feedback-analyzer.ts` analyzes weekly feedback via a separate GPT-4o call, stores adjustment recommendations in `WeeklyFeedback.aiAnalysis` which feeds into the next generation context

### Onboarding Data Flow

Each of the 6 onboarding steps stores data in `sessionStorage` (keyed as `onboarding_goals`, `onboarding_bodyData`, etc.). The final step collects all stored data and POSTs to `/api/user/onboarding`, which uses a Prisma `$transaction` to atomically create the UserProfile, HealthConditions, and set `onboardingComplete = true`.

### Key Singletons

- `src/lib/prisma.ts` — Prisma client (global ref for dev hot-reload)
- `src/lib/openai.ts` — OpenAI client (same pattern)
- `src/lib/auth-options.ts` — NextAuth config (JWT callbacks enrich session with `id` and `onboardingComplete`)

### UI Conventions

- shadcn/ui components in `src/components/ui/` — use Sonner (not toast) for notifications
- `useRef()` must receive `undefined` as initial argument (React 19 + strict TS)
- Playful design: gradient accents (purple-pink-orange), rounded-2xl corners, framer-motion animations
- Mobile-first: sidebar collapses to Sheet on mobile, fixed bottom MobileNav (md:hidden)
- Constants/labels for all enums in `src/lib/constants.ts` (GOAL_LABELS, EQUIPMENT_LABELS, etc.)

### Environment Variables

Required in `.env`: `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, `NOTION_CLIENT_ID`, `NOTION_CLIENT_SECRET`, `NOTION_REDIRECT_URI`
