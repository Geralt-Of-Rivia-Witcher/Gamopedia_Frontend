# Repository Guidelines

## Project Structure & Module Organization

This repository is the active Next.js App Router application; it serves both the UI and server-side API routes. Pages and handlers live in `src/app/`; reusable UI is in `src/components/`; IGDB authentication, requests, caching, and normalization are in `src/lib/igdb.ts`. Shared domain types and date helpers are in `src/types/` and `src/utils/`. `src/styles.css` and `DESIGN.md` define the visual system. The separate `../backend/` repository is a deprecated Express/RAWG implementation; treat it as historical reference and make active changes here.

## Build, Test, and Development Commands

Run commands from this repository root with Yarn 1:

- `yarn install` installs dependencies.
- `yarn dev` starts the local Next.js server at `http://localhost:3000`.
- `yarn typecheck` runs strict TypeScript checks.
- `yarn eslint .` checks lint without modifying files. `yarn lint` runs ESLint with `--fix` and may edit files.
- `yarn format:check` verifies Prettier formatting; `yarn format` rewrites files.
- `yarn build` creates a production build; `yarn start` serves it.

There is no automated test suite configured yet. Run typecheck, lint, and build for changes that affect application behavior.

## Coding Style & Naming Conventions

Use strict TypeScript and React. Name components and component files in PascalCase (for example, `Game.tsx`); use camelCase for functions, variables, and utilities. Use the `@/` alias for imports from `src/`. Keep API credentials and IGDB calls server-side. Follow `DESIGN.md` and existing CSS variables when changing UI; preserve accessible labels, keyboard behavior, responsive layouts, and light/dark theme support. Format with Prettier and lint with ESLint.

## Feature Quality Bar

Treat UI and UX as release requirements for every feature. Before coding, trace the existing interaction and visual patterns; extend the established archive design instead of adding a disconnected style. Consider desktop and mobile layouts, loading, empty, error, focus, and expanded states. Keep controls understandable, keyboard accessible, and consistent with the existing light and dark themes. Do not trade visual clarity or interaction quality for implementation speed.

Keep TypeScript strict end to end. Model domain data and component props explicitly, and narrow API or user input at its boundary. Do not use `any`, `@ts-ignore`, `@ts-nocheck`, unsafe type assertions, or non-null assertions to silence errors. Prefer `unknown` for untrusted values and validate or narrow it before use. If an exceptional escape hatch is unavoidable, keep it local and explain why in a code comment; never weaken compiler settings to make a feature pass.

## Testing Guidelines

No unit or end-to-end framework is currently installed. For UI changes, manually inspect desktop and narrow layouts, loading/empty states, keyboard focus, and both themes. For API or data changes, run `yarn typecheck` and verify the affected page or route locally. Do not claim visual behavior is verified unless it was inspected.

## Commit & Pull Request Guidelines

Recent commits use short prefixes such as `feature:` and `fix:` followed by an imperative summary (for example, `feature: add language details`). Keep commits focused. Pull requests should explain the user-visible change, include screenshots for UI updates, note configuration changes, and list checks run. Link related issues when applicable.

## Security & Configuration

Create `.env.local` in this repository for `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`. Never commit credentials or expose them through `NEXT_PUBLIC_` variables. Restart Next.js after changing environment values.
