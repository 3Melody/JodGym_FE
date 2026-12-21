# JodGym Frontend Workspace Rules

## 1. Design System & Architecture
- Follow all visual, typography, theming (Light & Dark modes via semantic tokens / `bg-fill/*`), mobile-shell (`max-w-[430px]`), and consumer Thai copywriting rules defined in @[DESIGN.md](./DESIGN.md) on every screen and component.
- Keep `src/domain/` 100% framework-agnostic (Pure TypeScript + Zod only; no React, Dexie, or DOM imports).

## 2. Versioning, Git Worktrees, Release Branches & In-App Changelog
- **Worktree Isolation**: Always perform feature or release work inside a dedicated Git worktree under `../worktrees/JodGym_FE-v<X.Y.Z>` on branch `release/v<X.Y.Z>`, keeping the main checkout clean on `main`.
- **Semantic Version Progression (from `1.0.0`)**:
  - Increment `"version"` in `package.json` AND `APP_VERSION` in `src/config/releases.ts` together (`1.0.x` for fixes/UI polish, `1.x.0` for new features, `x.0.0` for major changes).
  - Prepend a new consumer-friendly Thai changelog entry at the top of `APP_RELEASES` in `src/config/releases.ts` so the in-app **อัปเดตเวอร์ชันใหม่** dialog automatically informs users what changed (enforced by `src/config/__tests__/releases.test.ts`).
- **Rollback-Ready Branches & Tags**:
  - After `typecheck`, `test`, and `build` pass in the worktree, commit on `release/v<X.Y.Z>`, merge into `main`, tag `v<X.Y.Z>`, and push `main`, `release/v<X.Y.Z>`, and tag `v<X.Y.Z>` to `origin` so rolling back to any previous version branch is effortless.
