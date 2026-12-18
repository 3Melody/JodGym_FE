import { Link, useRouterState } from '@tanstack/react-router';
import { BarChart3, Dumbbell, Flame, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'ซ้อมเวท', icon: Dumbbell },
  { to: '/nutrition', label: 'โภชนาการ', icon: Flame },
  { to: '/analytics', label: 'สถิติ', icon: BarChart3 },
  { to: '/settings', label: 'ตั้งค่า', icon: Settings },
] as const;

export function BottomTabNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-zinc-950/95 backdrop-blur-md pb-safe">
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pt-1.5 pb-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active =
            to === '/' ? pathname === '/' || pathname.startsWith('/workout') : pathname.startsWith(to);

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors min-h-[48px]',
                active
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className={cn('h-5 w-5', active && 'stroke-[2.4px]')} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
