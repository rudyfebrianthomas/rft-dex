# rft-dex

[![Expo](https://img.shields.io/badge/Expo-~58.1.3-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.88.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-~6.0.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-%5E2.120.0-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Cross-platform Pokemon Pokedex and cloud-synced Living Dex box tracker built with Expo Router, React Native, NativeWind, TanStack Query, and Supabase. Runs on Android, iOS, and Web from a single TypeScript codebase backed by PokeAPI and per-user Postgres persistence.

**Live Demo:** [https://rft-dex.vercel.app](https://rft-dex.vercel.app)

![rft-dex preview](public/preview.webp)

## ✨ Features

- **Game-Scoped Pokedex (`src/components/pokedex-grid.tsx`)**: Browse the National Dex (`#0001` to `#1025`) or game-specific regional dexes across mainline titles and spin-offs with generation dividers, live name or `#` search, and Pokemon type badges.
- **Pokemon Detail (`src/app/pokemon/[id].tsx`)**: Inspect base stats, EV yields, abilities, defensive type matchups, flavor text, evolution chains, game-filtered wild encounters and moves, form artwork modals, shiny or female sprite toggles, and cry audio playback via `expo-audio`.
- **Cloud-Synced Living Dex (`src/components/living-dex-screen.tsx`)**: Sign in with Supabase email authentication to create, pin, reorder, rename, or delete trackers in `Living`, `Living Form`, `Final Form`, or `Final + Form` modes with `Normal` or `Shiny` sprites.
- **Interactive PC Boxes (`src/components/living-dex-boxes.tsx`)**: Toggle individual Pokemon or entire boxes (`5x4` for Gen I/II, `6x5` for Gen III+) with swipeable box paging and modal jump pickers on mobile or multi-box grids on web.
- **Drawer, Settings & About (`src/components/pokedex-drawer.tsx`, `src/components/settings-screen.tsx`, `src/components/about-screen.tsx`)**: Navigate between `Pokedex`, `Living Dex`, `Settings` (`System Default`, `Light`, `Dark` themes), and `About` (`RFT Dex` overview and `PokeAPI` link).
- **Web Link Previews (`public/index.html`)**: Serves Open Graph and Twitter Card metadata pointing to `/preview.webp` for rich social share cards.

## 🧱 Architecture

The app separates Expo Router UI screens (`src/app/`, `src/components/`) from PokeAPI fetching and normalization (`src/lib/`, `src/hooks/`) and Supabase persistence (`src/context/`). TanStack Query caches Pokedex, type, and detail responses in memory, while `AuthProvider` and `LivingDexProvider` hydrate session and box progress from Supabase on sign-in, web window focus, and mobile foreground resume.

```mermaid
flowchart LR
  A["Expo Router UI"] -->|"Hooks & Contexts"| B["Domain & Query Layer"]
  B -->|"REST Fetch"| C[("PokeAPI v2")]
  B -->|"Auth & RLS Sync"| D[("Supabase Postgres")]

  style A fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style B fill:#ecfdf5,stroke:#10b981,color:#065f46
  style C fill:#fefce8,stroke:#eab308,color:#713f12
  style D fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
```

> [!NOTE]
> `AuthProvider` and `LivingDexProvider` read `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` at startup; when missing, Pokedex browsing still works while Living Dex tracking requires sign-in.

> [!IMPORTANT]
> Boxable forms, gender differences, and evolution chains are filtered in memory (`src/constants/dex-modes.ts`, `src/constants/dex-metadata.ts`), and Postgres row access is restricted via `auth.uid()` RLS policies (`supabase/migrations/0001_living_dex_trackers.sql`).

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Framework | Expo `~58.1.3` / Expo Router `~58.1.0` | Cross-platform routing and native/web runtime |
| UI Runtime | React `19.3.0` / React Native `0.88.2` | Mobile and web UI rendering |
| Styling | NativeWind `^4.2.7` / Tailwind CSS `^3.4.19` | Utility-first light and dark styling |
| Data Fetching | TanStack React Query `^5.108.7` | Cached PokeAPI queries and retry state |
| Backend | Supabase JS `^2.120.0` / AsyncStorage `2.2.0` | Email auth, session storage, and Postgres sync |
| Media & Motion | `expo-audio`, `expo-image`, Reanimated `4.7.1` | Cry playback, sprite caching, and drawer animations |
| Language | TypeScript `~6.0.3` | Strict static typing with `@/*` path aliases |
| Testing | `jest-expo` `~58.0.16` / RNTL `^14.1.1` | Unit and component behavior testing |

## 🚀 Getting Started

### Prerequisites

- Node.js `20+`
- npm
- Supabase project (required for Living Dex cloud trackers)

### Local Setup

```bash
git clone https://github.com/rudyfebrianthomas/rft-dex.git
cd rft-dex
npm install
cp .env.example .env.local
npm start
```

Open Expo DevTools in your terminal, or run `npm run web`, `npm run android`, or `npm run ios` after filling `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` in `.env.local` and running the SQL migrations.

## 📜 Scripts

```bash
npm start             # Start Expo development server
npm run android       # Build and run native Android app
npm run ios           # Build and run native iOS app
npm run web           # Start Expo web target
npm run lint          # Run ESLint via expo lint
npm test              # Run Jest test suite
npm run test:run      # Run Jest sequentially in single band
npm run test:watch    # Run Jest in interactive watch mode
npm run test:coverage # Run Jest with coverage report
```

## 🗄️ Database

- **Schema (`supabase/migrations/0001_living_dex_trackers.sql`)**: Creates `public.living_dex_trackers` (`id`, `user_id`, `name`, `game_id`, `caught_species_ids`, `created_at`, `updated_at`) with `living_dex_trackers_user_idx`.
- **Dex Modes (`supabase/migrations/0002_living_dex_modes_and_forms.sql`)**: Adds `dex_mode` (`living`, `living-form`, `final-form`, `final-form-form`) and `caught_slot_keys text[]`, backfilling legacy integer species IDs.
- **Tracker Extensions (`supabase/migrations/0003_living_dex_trackers_ext.sql`)**: Adds `is_shiny`, `is_pinned`, and `sort_order` columns for shiny sprites, pinning, and custom ordering.
- **Indexes / Policies**: Row Level Security enables `authenticated` `select`, `insert`, `update`, and `delete` policies gated on `(select auth.uid()) = user_id`, with `anon` and `public` access revoked.

## 🧪 Testing

Configured with Jest (`jest.config.js`), `jest-expo`, and `@testing-library/react-native` using boundary mocks in `tests/setup.ts`:

- `tests/constants/`: Verifies game lookups, generation ranges, dex mode filtering, shiny sprite URLs, and gender/regional evolutions.
- `tests/lib/`: Verifies PokeAPI parsers, detail mapping, Living Dex row normalization/sorting, and Supabase env gating.
- `tests/context/`: Verifies `ThemePreferenceProvider`, `AuthProvider`, and `LivingDexProvider` state transitions and error rollbacks.
- `tests/hooks/`: Verifies `useIsClient`, `usePokedex`, `useLivingDexEntries`, and `usePokemonDetail`.
- `tests/components/` & `tests/app/`: Verifies drawers, modals, settings, `AboutScreen`, Pokedex grid, Pokemon detail cry playback, and Living Dex box workflows.

## 📦 Deployment

Configured for static web hosting on Vercel in `vercel.json`, running `npx expo export --platform web` into `dist` with a catch-all rewrite to `/index.html` for client-side Expo Router routes. Android APK builds are distributed via GitHub Releases (`v1.0.0`).

## 📁 Project Structure

```text
rft-dex/
├── assets/
├── public/
│   ├── index.html
│   └── preview.webp
├── src/
│   ├── app/
│   │   └── pokemon/
│   ├── components/
│   │   └── pokemon-detail/
│   ├── constants/
│   ├── context/
│   ├── hooks/
│   ├── lib/
│   └── types/
├── supabase/
│   └── migrations/
├── tests/
│   ├── app/
│   ├── components/
│   ├── constants/
│   ├── context/
│   ├── helpers/
│   ├── hooks/
│   ├── lib/
│   └── mocks/
├── .env.example
├── app.json
├── babel.config.js
├── eslint.config.js
├── jest.config.js
├── metro.config.js
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vercel.json
```

## 📄 License

Licensed under the [MIT License](LICENSE).
