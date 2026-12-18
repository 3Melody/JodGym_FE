import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { Dumbbell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <header className="border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-5 w-5 text-primary" />
          <span className="font-bold tracking-tight text-lg">JodGym (จดยิม)</span>
        </div>
        <Badge variant="secondary">Offline-First Ready</Badge>
      </header>
      <main className="flex-1 p-4 max-w-md mx-auto w-full">
        <Outlet />
      </main>
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <Card>
      <CardHeader>
        <CardTitle>พร้อมลุยซ้อมวันนี้</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground space-y-2">
        <p>
          Milestone 1 Foundation: ระบบคำนวณ Progressive Overload (Epley e1RM) และ Macro
          Aggregation พร้อมใช้งานแบบ 100% Type-Safe
        </p>
      </CardContent>
    </Card>
  ),
});

const routeTree = rootRoute.addChildren([indexRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
