import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { AppShell } from '@/components/layout/AppShell';
import { AuthScreen } from '@/features/auth/components/AuthScreen';
import { CoachOnboardingScreen } from '@/features/coach/components/CoachOnboardingScreen';
import { NutritionScreen } from '@/features/nutrition/components/NutritionScreen';
import { SettingsScreen } from '@/features/settings/components/SettingsScreen';
import { PresetsExplorerScreen } from '@/features/workout/components/PresetsExplorerScreen';
import { WorkoutScreen } from '@/features/workout/components/WorkoutScreen';

const rootRoute = createRootRoute({
  component: AppShell,
});

const indexWorkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: WorkoutScreen,
});

const coachRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/coach',
  component: CoachOnboardingScreen,
});

const presetsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/presets',
  component: PresetsExplorerScreen,
});

const nutritionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/nutrition',
  component: NutritionScreen,
});

const analyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/analytics',
  component: lazyRouteComponent(
    () => import('@/features/analytics/components/AnalyticsScreen'),
    'AnalyticsScreen',
  ),
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsScreen,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: AuthScreen,
});

const routeTree = rootRoute.addChildren([
  indexWorkoutRoute,
  coachRoute,
  presetsRoute,
  nutritionRoute,
  analyticsRoute,
  settingsRoute,
  loginRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
