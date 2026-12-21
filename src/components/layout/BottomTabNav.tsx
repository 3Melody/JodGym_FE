import { Link, useRouterState } from '@tanstack/react-router';
import { BarChart3, Dumbbell, Flame, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'ซ้อม', icon: Dumbbell },
  { to: '/nutrition', label: 'โภชนาการ', icon: Flame },
  { to: '/analytics', label: 'สถิติ', icon: BarChart3 },
  { to: '/settings', label: 'ตั้งค่า', icon: Settings },
] as const;

export function BottomTabNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-fill/10 bg-background/70 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150">
      <div className="grid grid-cols-4 px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active =
            to === '/' ? pathname === '/' || pathname.startsWith('/workout') : pathname.startsWith(to);

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                active ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" />
              )}
              <Icon className={cn('h-5 w-5', active && 'text-brand')} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
