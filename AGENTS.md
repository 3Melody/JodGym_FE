# JodGym Frontend Workspace Rules

- Follow all visual, typography, theming (Light & Dark modes via semantic tokens / `bg-fill/*`), mobile-shell (`max-w-[430px]`), and consumer Thai copywriting rules defined in @[DESIGN.md](./DESIGN.md) on every screen and component.
- Keep `src/domain/` 100% framework-agnostic (Pure TypeScript + Zod only; no React, Dexie, or DOM imports).
