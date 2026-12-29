# Project: Workout Tracker

Read SPEC.md in full before making any changes. It is the source of truth for
scope, data model, routines and build order.

## About the person you are working with

- I am not a developer. I work in venture capital. I can read logic and reason
  about tradeoffs, but I do not know framework conventions, package ecosystems,
  or shell commands.
- Explain what you are about to do in plain language before you do it.
- Do not assume I know acronyms. Expand them the first time.
- When there is a decision to make, give me two or three options with the
  tradeoffs and your recommendation. Do not ask an open question with no
  context.
- Tell me the risk up front rather than letting me discover it later.
- Be direct. I would rather hear that something was a bad idea than have it
  quietly worked around.

## Stack (do not substitute anything)

- Next.js, App Router, TypeScript
- Supabase for Postgres, Auth, and Row Level Security
- Tailwind CSS with shadcn/ui components
- Recharts for charts
- Deployed to Vercel
- Progressive Web App, installable to a phone home screen

If you think a different tool is genuinely better, say so and explain why, but
do not switch without my agreement.

## Supabase specifics

- This project uses the new Supabase API key format: `sb_publishable_...` and
  `sb_secret_...`. It does NOT use the legacy `anon` and `service_role` JWT
  keys. Name environment variables accordingly.
- The publishable key is safe in the browser. The secret key must never reach
  client-side code.

## Hard rules

- **Mobile first.** Every screen must be usable one handed, on a phone, in a
  gym, quickly. Desktop is an afterthought.
- **Set level logging only.** Never aggregate at write time. All analytics
  derive from the sets table at read time.
- **All database access goes through Supabase with Row Level Security
  enabled.** Never bypass RLS. Never use the secret key from the client.
- **Database changes go in `/supabase/migrations` as numbered SQL files.**
  Never tell me to click around in the Supabase dashboard to change schema.
  Every schema change must be reproducible from the repo.
- **Ask before adding any npm package.** Tell me what it does, whether there
  is a built-in alternative, and confirm it is free.
- **Secrets live in `.env.local` only.** Never hardcode them. Never commit
  them. Confirm `.env.local` is in `.gitignore` before the first commit.
- **Everything stays on free tiers.** Flag anything that would create a
  recurring cost.
- **Do not invent exercise definitions.** SPEC.md section 3 flags two exercise
  names that need confirming with me before seeding. Ask rather than guess.

## Working style

- Do one task at a time. Stop after each and show me what changed.
- Never make sweeping changes across many files without first telling me what
  you plan to touch.
- After each feature works end to end, stop, tell me to commit, and give me
  the commit message.
- If something you tried did not work, say so plainly. Do not paper over it
  and move on.
- If I ask for something that contradicts SPEC.md, point out the conflict
  before doing it.

## Build order (do not skip ahead)

1. Scaffold Next.js, TypeScript, Tailwind, shadcn/ui
2. Push to GitHub, connect Vercel, deploy the empty app and confirm it loads
3. Supabase schema plus RLS policies, as a migration file
4. Auth. Both accounts able to log in
5. Exercise library seed data, generated as one JSON file
6. Seed the seven routines from SPEC.md section 3
7. Workout logging screen
8. Workout history and previous-performance display

Step 2 comes before any real feature work. Proving the deploy pipeline on an
empty app is far cheaper than debugging it later on a half-built one.

## Current phase

**All 5 phases complete.** App is feature-complete per SPEC.md.

Phase 1 (logging) is complete — all 12 build steps done.

Phase 2 (history, PRs, routine editing) is complete — all 10 steps done.

Phase 3 (analytics) is complete — all 6 tasks done:
1. Analytics page scaffold (`/analytics` with nav link from home)
2. e1RM trend chart per exercise (Recharts line chart on exercise history)
3. Weekly hard sets per muscle group (stacked bar chart)
4. Volume load trend per muscle group (multi-line chart)
5. Training frequency & adherence (workouts per week bar chart with average)
6. Imbalance ratios (push:pull and quad:hamstring grouped bar charts)

Phase 4 (plateau engine) is complete — all 5 tasks done:
1. Database migration (`plateau_alerts` table with RLS)
2. Detection engine (`src/lib/plateau.ts`) — 6 signals, 4 guardrails
3. Server runner (`src/lib/plateau-runner.ts`) — data fetching, variation
   map from exercises table, deduplication, alert storage
4. Home page insight cards with dismiss and 14-day cooldown

Phase 5 (notifications) is complete — 2 of 3 tiers done:
1. In-app insight cards — done (plateau cards from Phase 4)
2. Weekly email digest — done (`/api/weekly-digest` route, Resend,
   pg_cron fires every Sunday 8am UTC). Digest builder at
   `src/lib/weekly-digest.ts`.
3. Web push — skipped per spec (low priority, iOS restrictions)

Pre-Phase 3 fixes (all done):
- Household toggle, bodyweight & notes inputs, 250 exercises, equipment filter

Post-audit bug fixes (all done):
- Custom exercise form: equipment and movement pattern values now use
  underscored format matching the database (was breaking imbalance chart
  and plateau engine for custom exercises)
- Exercise picker: equipment filter for smith machine, EZ bar, and
  resistance band now matches seeded exercise values (was returning zero
  results)
- RPE input: optional 1-10 select dropdown added to each working set row
  for weight_reps, bodyweight_reps, and reps_only tracking types (the
  sets table already had the rpe column but no UI was writing to it)

Kriti feedback items (all done):
- Delete workout, back buttons, retroactive logging, sports/cardio tracking
- Core routine — Kriti builds herself using routine builder

Post-spec audit fixes (all done):
- Previous performance query now filters by current user only (was
  showing household member's data as "Last time" during workout logging)
- Minimal service worker added (`public/sw.js`) + registration in
  `layout.tsx` — app is now installable as a PWA
- Rest timer now saves actual rest duration to `sets.rest_seconds` on
  dismiss (column existed but was never written to)
- Exercises added mid-workout via "+ Add Exercise" now fetch previous
  performance, pre-fill sets, and show the "Add weight?" progression
  prompt (previously only routine-template exercises got this)

Spec gaps acknowledged and intentionally skipped:
- Favourites in exercise search — "recently used" covers the need
- Drag-to-reorder in routine editor — up/down buttons work better
  on mobile touch screens

Offline-first was removed from the spec (not pursuing).

13 database migrations exist (00001–00013). All applied to Supabase.

Vercel environment variables set: `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`,
`CRON_SECRET` (all marked sensitive, production + preview).

pg_cron job `weekly-digest` is scheduled in Supabase (Sunday 8am UTC).

Resend is on free tier — currently can only send to Karan's email. To
send to Kriti, verify a domain in Resend dashboard.

UI/UX overhaul (complete — see `UI_UX_OVERHAUL.md` for full plan):
- Steps 1–6 done (Tier 1: Foundation):
  1. Teal accent color, safe-area fix, chart hsl/oklch bug fix
  2. Toast notifications (Sonner replaces all alert() calls)
  3. Lucide icons throughout (replaces Unicode symbols)
  4. Bottom navigation bar (4 tabs: Home, Workout, History, Profile),
     `(main)` route group, Profile page, redundant back buttons removed
  5. Home page redesign (data-rich dashboard with stats, last workout,
     quick-start card, plateau alerts)
  6. Workout completion summary (duration, sets, volume, PRs,
     per-exercise breakdown)
- Steps 7–10 done (Tier 2: Experience Polish):
  7. Animated transitions — exercise search/picker now uses bottom-sheet
     Drawer (`@base-ui/react`) with drag-to-dismiss
  8. Unified exercise search — merged `exercise-picker.tsx` and
     `exercise-search.tsx` into one component with recently-used,
     filter chips, grouped listing, and custom exercise creation
  9. Finish confirmation — AlertDialog before ending workout, bigger
     touch targets (44px) on set checkmarks and routine editor buttons
  10. Skeleton loading screens for all routes (History, Analytics,
      Bodyweight had them from v1; Home, More, Workout/new, Workout/[id],
      Routines, Routines/[id], Exercises/[id] added later);
      set undo (tap green checkmark to uncomplete and delete from DB)
- Steps 11–13 done (Tier 3: Refinement):
  11. Theme-aware charts — `src/lib/chart-colors.ts` with light/dark
      muscle color palettes, all chart components use `useMuscleColors()`
  12. Circular rest timer — SVG circle countdown with stroke-dashoffset
      animation, time inside circle, skip/dismiss button
  13. History cards enriched (volume, exercise names, teal left border),
      dynamic `<meta name="theme-color">` in ThemeProvider
- New packages: `sonner`, `@base-ui/react` (Drawer, AlertDialog, Skeleton)
- Route structure: authenticated pages now live under `src/app/(main)/`,
  login/signup stay at `src/app/`. URLs unchanged.

StrongBoi rebrand & UI polish (all done):
- App renamed from LiftLog to StrongBoi (metadata, manifest, login,
  email digest, PWA icons)
- Barbell mark logo from design handoff (teal plates on dark tile,
  `icon-1b.svg`). PNGs generated at 192px and 512px.
- Font changed from Geist to Inter via `next/font/google`; fixed CSS
  variable wiring (`--font-sans` instead of `--font-geist`)
- Icon sizes bumped two tiers: stat cards and inline icons to `h-6 w-6`,
  bottom nav icons to `h-7 w-7`, primary action icons to `h-6 w-6`
- Bottom nav raised with `pb-3`, container `h-16`, tab width `w-20`
- Button touch targets increased: default 32→40px, sm 28→36px,
  lg 36→44px, icon 32→40px, icon-sm 28→36px, icon-lg 36→44px
- Workout inputs bumped from `h-9` to `h-11` (44px), set checkmark
  `h-12 w-12`, "+ Add set" button padding increased
- All pages updated to `pb-24` for taller bottom nav

UI/UX overhaul v2 (complete — plan at `~/.claude/plans/should-i-use-claude-serene-naur.md`):
4 tiers, 16 steps. Two approved spec overrides: RPE tap-to-reveal (Step 10),
previous performance as ghost placeholders (Step 11).

- Tier 1 done (Steps 1–5: Visual Foundation):
  1. Card elevation — dark card oklch 0.205→0.22, shadow-sm/shadow-md on Card
  2. Micro-label cleanup — all text-[10px]/text-[11px] → text-xs (23 instances, 9 files)
  3. Login branding — barbell logo (64px) + tagline on login and signup pages
  4. Color tokens — --success (green) and --warning (amber) in globals.css
  5. Keyframe animations — set-complete, pr-celebrate, rest-done-pulse defined
- Tier 2 done (Steps 6–9: Information Architecture):
  6. Bottom nav 4→5 tabs (Home, Workout, History, Analytics, More), w-20→w-16
  7. More page at /more replaces Profile; Analytics link removed (has own tab)
  8. Exercise names in workout session are tappable links to /exercises/[id];
     BackButton component uses router.back() for context-aware navigation
  9. History page List/Calendar toggle; calendar-heatmap.tsx month grid with
     teal dots on workout days, prev/next month nav, tap-to-navigate
- Tier 3 done (Steps 10–14: Workout Logging Experience):
  10. RPE tap-to-reveal — removed RPE `<select>` and 3rem column from
      all set grids; completed working sets show tappable "RPE" label
      with circular buttons 6–10; saves via DB update; `updateRpe`
      callback and `rpeOpenFor` state added
  11. Ghost placeholders — "Last: 80kg × 10, 10, 8" text removed;
      previous performance now shows as placeholder values in weight/reps
      inputs (visible when field is cleared); pre-fill kept for one-tap
      logging; dead `formatPrevious` function removed
  12. Set completion micro-interaction — checkmark gets `set-complete`
      keyframe animation (300ms scale bounce); `navigator.vibrate(50)`
      haptic on successful set save
  13. PR celebration upgrade — `animate-bounce` → `pr-celebrate` keyframe
      (600ms slide-down + gold glow); timeout 4s→5s; double-buzz haptic
      `navigator.vibrate([100, 50, 100])` distinguishes from set buzz
  14. Rest timer enlarged — CIRCLE_SIZE 80→120, STROKE_WIDTH 5→6, time
      text-lg→text-2xl, dismiss button h-8→h-11 text-sm, padding py-3→py-5,
      `rest-done-pulse` animation on timer expiry
- Tier 4 done (Steps 15–16: Stretch Polish):
  15. Home page quick links — added then removed in UI redesign pass
      (both destinations accessible from More page; pills cluttered
      the home screen focal point)
  16. Exercise history links in workout detail — already done as part of
      Step 8 (exercise names in history/[id] were already Link components
      to /exercises/[id])

Performance (all done):
- Skeleton loading screens added to all main routes — navigation shows
  instant skeleton feedback instead of frozen screen while server
  components fetch data from Supabase

Code audit fixes (all done — 4 major, 3 moderate, 6 marginal):

Major:
- Error boundaries: route-level `src/app/(main)/error.tsx` + reusable
  `src/components/error-boundary.tsx` for individual sections (charts,
  alerts). Prevents full page crashes.
- Generated Supabase types (`src/lib/supabase/database.types.ts`) —
  `createBrowserClient<Database>` and `createServerClient<Database>`
  for type-safe DB queries. Custom exercise form uses DB enum types.
- Workout session split: 1,204-line god component → 4 files:
  `workout-session.tsx` (679 lines), `exercise-card.tsx` (337 lines),
  `workout-summary.tsx` (133 lines), `types.ts` (shared type defs)
- Analytics date-range filter: default 12 weeks, options for 6mo/1yr/all.
  Prevents unbounded queries on growing data.

Moderate:
- Plateau detection moved from every home page load to post-workout
  fire-and-forget. Home page reads cached alerts only.
- Rest timer useEffect split: interval runs once (empty deps), vibration
  effect watches `remaining` with ref guard. Was tearing down/recreating
  interval 180 times per rest period.
- Unit tests: vitest + 36 tests covering `computeE1rm`, `computePRs`,
  `checkNewPRs` (pr.test.ts) and all 6 plateau detection signals
  (plateau.test.ts). Run with `npm test`.

Marginal:
- Shared format utilities: `src/lib/format.ts` with `parseLocalDate`,
  `formatDateShort`, `formatDateLong`, `formatDateRelative`,
  `formatDuration`. Replaced 6 duplicate definitions across 7 files.
- "Finish" button changed from red destructive to primary (teal) variant
- Workout page parallelized: `prevSets` + `existingSets` queries run
  via `Promise.all` instead of sequentially
- Exercise search caching: exercise list (~250 items) fetched once and
  cached in ref; subsequent drawer opens only re-fetch recent IDs

New dev dependencies: `vitest` (test runner)
New files: `vitest.config.ts`, `src/lib/pr.test.ts`,
`src/lib/plateau.test.ts`, `src/lib/format.ts`

UI redesign pass (all done — 3 fixes from independent UX review):

1. Home screen focal point:
   - Start Workout hero button unwrapped from Card, enlarged to h-16
   - Stat grid changed from 3-col to 2-col, weekly count and streak
     promoted to text-3xl font-bold
   - Bodyweight demoted to inline text-xs below grid (hidden when null)
   - Quick-link pills (Routines/Bodyweight) removed (both in More page)

2. Analytics chart insights:
   - All 4 chart components (hard sets, volume trend, frequency,
     imbalance) now compute and display one-sentence auto-generated
     insights from existing data inside useMemo — no new queries
   - Insights compare recent vs prior half of 8-week window
   - Gracefully hidden when < 5 weeks of data or change is negligible

3. Workout screen progress and input improvements:
   - Progress bar below header tracks non-warmup set completion
   - +/- 2.5kg stepper buttons on weight inputs (weight_reps and
     bodyweight_reps tracking types)
   - Checkmark enlarged from h-12 w-12 to h-14 w-14
   - Completed exercises auto-collapse to compact one-line card showing
     set count and top weight; tap to expand, ChevronUp to re-collapse

Workout session improvements (all done):
- Resume in-progress workouts: home page detects active workouts
  (`ended_at IS NULL`) and shows Resume Workout button with routine
  name and set count. Bottom nav Workout tab dynamically links to
  the active session with a teal dot indicator.
- Edit historical workouts: history detail page has Edit button that
  reopens the finished workout in the session UI. Edit mode suppresses
  rest timer, PR detection, vibration, progression prompts, and
  auto-collapse. Bodyweight and notes pre-populate from existing data.
  Save button updates workout metadata and navigates back to history.
  To change a set: tap green checkmark to uncomplete (deletes from DB),
  edit values, tap again to re-complete (inserts new row).
- Mid-workout exercise fix: exercises added via "+ Add Exercise" during
  a workout are now properly restored on resume or edit. Server
  component detects sets for exercises outside the routine template
  and includes them.

User feedback fixes (all done):
- Bottom nav active workout query: added `user_id` filter so household
  members' active workouts don't appear as yours (teal dot + nav link)
- Exercise search drawer: forced near-full-screen height (2rem top gap
  instead of 6rem), removed autoFocus to prevent mobile keyboard from
  hiding exercise list, compacted header padding
- YouTube "how to perform" links: ExternalLink icon next to exercise
  name in workout session exercise cards; text link in exercise detail
  page header. Opens YouTube search for "[exercise name] exercise form"
- CSV import (`/more/import`): upload CSV from Strong, Hevy, or JEFIT.
  Auto-detects format from column headers. Matches exercise names to
  database (by name and aliases). Shows preview with unmatched exercise
  warnings before importing. Parser at `src/lib/csv-import.ts`.
  Accessible from More page → Import Workouts.

UX polish pass (all done — 4 tiers, 14 files):

- Tier 1: Workout screen touch targets — weight stepper buttons h-8→h-11
  (44px), RPE circles h-7→h-9 (36px), progression prompt buttons h-7→h-9,
  set grid headers and labels text-xs→text-sm, "+ Add set" min-h-[44px]
- Tier 2: Rest timer repositioned — floats as a card above bottom nav
  (`bottom: calc(5rem + safe-area)`) instead of covering it edge-to-edge.
  Added rounded-xl, shadow-lg, ring border
- Tier 3: App-wide readability — text-xs→text-sm across home page stat
  labels, history page filters/exercise names, history detail set grid,
  analytics range buttons, all 5 chart component titles, calendar heatmap
  day headers (py-2→py-2.5), exercise search filter chips (min-h-[36px])
  and section headers. Chart axis/legend fonts 11→13px. Chart insights
  promoted from muted-foreground to font-medium text-foreground
- Tier 4: History list grouped by week with sticky headers ("This week",
  "Last week", "Week of 18 Aug") using getMonday(). Home stat icons
  colored (TrendingUp text-primary, Flame text-warning, streak card
  bg-warning/5 at 3+ weeks). Chart insights styled with border-l-2
  border-primary accent. Empty states enhanced with BarChart3 icon
  (h-10 w-10), text-base headline, and action CTA

In-gym bug fixes (all done — 4 fixes from workout session feedback):

1. Bottom nav opaque + keyboard hiding: background changed from 80–95%
   opacity to fully opaque (no content bleeding). `visualViewport` API
   detects iOS keyboard and slides nav off-screen with transform
   animation (fixes nav floating mid-screen during input focus).
   Shared `useKeyboardOpen` hook at `src/lib/use-keyboard-open.ts`.
2. Routine editor sets editing: `value`+`onChange` → `defaultValue`+`onBlur`
   on Sets/Min reps/Max reps inputs. Was impossible to clear and retype
   because `parseInt("")` returned NaN and rejected the change.
3. Weight input readability: set grid changed from `1fr/1fr` to `3fr/2fr`
   for weight_reps and bodyweight_reps (weight gets 60% of space).
   Stepper buttons narrowed `w-11`→`w-9` (36px wide, 44px tall).
   Weight input usable width: ~15px → ~54px. Headers updated to match.
4. Rest timer persistence: timer state moved from local React state in
   `WorkoutSession` to `RestTimerProvider` context at layout level.
   Persisted to localStorage, survives navigation and page refresh.
   Wall-clock math (`Date.now() - startedAt`) instead of decrementing
   counter — accurate after unmount+remount. Timer also adjusts
   when keyboard is open (see rest timer keyboard fix below). Timer
   dismissed on workout finish.
   New files: `src/components/rest-timer-provider.tsx`,
   `src/components/layout-rest-timer.tsx`

Added-set pre-fill fix (done):
- "+ Add set" used to copy the set above, so sets beyond the routine
  default (e.g. sets 4–6 when the routine has 3) never showed last
  session's numbers. `addSet` in `workout-session.tsx` now pre-fills
  from the same set number last time. Weight uses last time's value
  unless the set above already differs from last time's weight (e.g.
  progression accepted), in which case today's weight carries. Falls
  back to copying the set above when last time had fewer sets.
- Workouts still open with the routine's default set count (user's
  choice); only manually added sets pull from last time.

Rest timer hidden behind keyboard fix (done):
- The timer dropped to the bottom of the page when the keyboard opened,
  which on iOS is behind the keyboard, so it vanished on the workout
  screen while typing. It now shows as a slim bar (time + Skip) directly
  above the keyboard, and returns to the full circle card when it closes.
  `useKeyboard` in `use-keyboard-open.ts` supplies the keyboard offset.

Housekeeping (all done):
- Middleware → proxy rename completed (`src/proxy.ts`), no deprecation warning
- Weekly digest route try-catch kept as safety net, indentation fixed

Performance pass (all done — 11 steps across 3 tiers, see `PERFORMANCE_PLAN.md`):

Tier 1 — Perceived speed:
1. Optimistic set completion: UI updates instantly on tap, DB save runs
   in background with rollback on error. (PowerSync made writes local,
   so `isSaving` flag and `updateTimerSetId` workaround were removed.)
2. Active workout context: `ActiveWorkoutProvider` holds workout ID from
   server, eliminates 2 Supabase queries per navigation in bottom nav.
3. Route prefetching: `router.prefetch()` on mount for all 5 nav tabs
   plus likely next pages (workout/new, history). Skeletons appear
   instantly on navigation.
4. Home page single RPC: `home_page_data()` Postgres function exists
   but is no longer used — PowerSync reads all dashboard data from
   local SQLite via `home-dashboard.tsx`. Migration
   `00012_home_page_data_function.sql` kept for reference.

Tier 2 — Data and query fixes:
5. History pagination: cursor-based (date, started_at), 20 per page,
   "Load more" button. Client component `history-list.tsx` handles
   subsequent pages. Calendar view uses separate lightweight query.
6. Analytics "All time" removed: max range is now 1 year (365 days).
   The "1 year" option already existed; "All time" was unbounded.

Tier 3 — Code quality:
7. `unwrapRelation<T>()` helper (`src/lib/supabase/helpers.ts`):
   replaced 23 `as unknown as` casts across 11 files. Centralizes
   Supabase relation type assumption.
8. Supabase client singleton: `createClient()` moved to `useRef` in
   workout-session, exercise-search, admin-panel. Removed `supabase`
   from 8 useCallback/useEffect dependency arrays.
9. Weekly digest idempotency: `last_digest_week` column on profiles
   table. Skips users already emailed this week. Migration
   `00013_last_digest_week.sql`.
10. Removed 5 `router.refresh()` calls after `router.push()` — push
    already fetches fresh server data for the destination page.
11. Accessibility zoom re-enabled (removed maximumScale/userScalable).
    Removed manual theme script (conflicts with next-themes). Removed
    minimal service worker (`sw.js` + `offline.html`) — only cached
    one fallback page, not worth the complexity.

14 database migrations exist (00001–00014). 00012–00013 added in this pass.
00014 added for PowerSync publication.

PowerSync local-first integration (complete):

Architecture: PowerSync puts a local SQLite database (via IndexedDB) on
the user's device. All client-side reads and writes go to local SQLite.
PowerSync syncs changes to/from Supabase in the background. This
eliminates skeleton loading screens on every page navigation — data is
already on the device.

- Packages: `@powersync/web`, `@powersync/react`
- Schema: `src/lib/powersync/schema.ts` — 8 tables (exercises, profiles,
  routines, routine_exercises, workouts, sets, bodyweight_log,
  plateau_alerts)
- Connector: `src/lib/powersync/connector.ts` — handles auth
  (fetchCredentials from Supabase session) and uploads (CRUD→Supabase)
- Provider: `src/components/powersync-provider.tsx` — custom context
  with nullable `PowerSyncDatabase`, SSR-safe, wraps `(main)/layout.tsx`
- Migration: `00014_powersync_publication.sql` — Postgres publication
  for change detection
- Env var: `NEXT_PUBLIC_POWERSYNC_URL` in `.env.local` and Vercel

Server component pattern: every authenticated page's server component
does auth-only (check user, redirect if not logged in), then renders a
client component that loads data from PowerSync. Examples:
- `page.tsx` → `home-dashboard.tsx` (home)
- `page.tsx` → `history-dashboard.tsx` (history)
- `page.tsx` → `workout-loader.tsx` (workout session)
- `page.tsx` → `analytics-dashboard.tsx` (analytics)
- `page.tsx` → `workout-detail.tsx` (history/[id])
- `page.tsx` → `routine-detail.tsx` (routines/[id])
- `page.tsx` → `exercise-detail.tsx` (exercises/[id])

What uses PowerSync (client components with `usePowerSyncDb()`):
- Page-level loaders: home-dashboard, history-dashboard, history-list,
  workout-loader, workout-session, analytics-dashboard, workout-detail,
  routine-detail, exercise-detail
- Shared components: exercise-search, export-all-workouts-button,
  plateau-alerts, delete-workout-button, rest-timer-provider,
  routine-list, routine-picker, bodyweight-tracker, routine-editor,
  custom-exercise-form, import page, active-workout-provider

What stays on Supabase (unchanged):
- Auth (login, signup, sign-out) — PowerSync doesn't handle auth
- Admin panel — queries `households` table which isn't synced
- `runPlateauDetection()` — complex analytics, fire-and-forget
- Weekly digest API route — runs server-side via pg_cron
- Server components — auth checks only (no data queries)

Key patterns:
- `usePowerSyncDb()` returns `PowerSyncDatabase | null` — always null-check
- Reads: `db.getAll<T>(sql, params)`, `db.getOptional<T>(sql, params)`
- Writes: `db.execute(sql, params)` — local SQLite, connector uploads
- Booleans: integers in SQLite (0/1), use `is_warmup = 0` in WHERE
- Arrays: JSON strings, `JSON.parse()` on read, `JSON.stringify()` on write
- New IDs: `crypto.randomUUID()` (browser API)
