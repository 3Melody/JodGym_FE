# JodGym Frontend (`JodGym_FE`)

Offline-first progressive overload workout & daily calorie/macro tracker built with **React + Vite + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + TanStack Router & Query + Dexie.js + Zustand + Recharts**, architected with clean layered boundaries for zero-rewrite wrapping into **Capacitor (iOS / Android)**.

## Architecture Layers
- `src/domain/`: 100% framework-agnostic Pure TypeScript + Zod schemas, Epley e1RM formula (`reps === 1` exact weight + bodyweight effective load), Progressive Overload Verdict Engine (`'overloaded' | 'maintained' | 'regressed' | 'first_time'`), Timestamp Rest Timer math, Macro Aggregation (immutable `FoodLog` snapshots), and `kg`/`lbs` UI conversion.
- `src/platform/`: Native bridge abstractions (`HapticsService`, `NotificationService`, `NetworkService`, `KeyValueStorageService`) with Web implementations ready to swap to Capacitor plugins.
- `src/infrastructure/`: `JodGymLocalDB` (Dexie IndexedDB), Local-First Repositories, Outbox Coalescer (topological FK push priority), Single-Flight JWT Refresh HTTP Client, and Background `SyncEngine`.
- `src/features/`: Feature-sliced Thai Dark-Mode Mobile UI (`workout`, `nutrition`, `analytics`, `settings`, `auth`) with `env(safe-area-inset-*)` support.

## Quick Start

```bash
cp .env.example .env
bun install

# Start Vite dev server on http://localhost:5173
bun run dev
```

## Verification

```bash
bun run typecheck
bun run test
bun run build
```
