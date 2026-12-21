import { useNavigate } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import type { GoalType } from '@/domain';
import { authApi } from '@/infrastructure/api/auth.api';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';

export function AuthScreen() {
  const navigate = useNavigate();
  const user = useSyncSessionStore((s) => s.user);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [goalType, setGoalType] = useState<GoalType>('maintain');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (user) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">บัญชีของคุณ</h2>
        <Card>
          <CardContent className="space-y-4 p-5 text-sm">
            <p className="text-muted-foreground">
              เข้าสู่ระบบด้วย{' '}
              <span className="font-semibold text-foreground">{user.email}</span>
            </p>
            <div className="flex gap-2">
              <Button onClick={() => void navigate({ to: '/' })} className="flex-1">
                กลับหน้าซ้อม
              </Button>
              <Button variant="secondary" onClick={() => void authApi.logout()}>
                ออกจากระบบ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        await authApi.login({ email, password });
      } else {
        await authApi.register({
          email,
          password,
          displayName: displayName.trim() || undefined,
          goalType,
        });
      }
      await navigate({ to: '/' });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'ยังไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ในขณะนี้ คุณยังจดซ้อมต่อในเครื่องได้ตามปกติ',
      );
    } finally {
      setBusy(false);
    }
  }

  function handleOAuthUnavailable(providerLabel: string) {
    setErrorMsg(
      `การเข้าสู่ระบบด้วย ${providerLabel} จะเปิดใช้งานบนแอปมือถือ ในระหว่างนี้สามารถใช้อีเมลหรือจดซ้อมต่อได้ทันที`,
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="ย้อนกลับ"
          onClick={() => void navigate({ to: '/' })}
          className="glass flex h-11 w-11 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold tracking-tight">บัญชี JodGym</h2>
          <p className="text-xs text-muted-foreground">
            ซิงก์ข้อมูลการซ้อมและมื้ออาหารข้ามอุปกรณ์อัตโนมัติ
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-fill/[0.07] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              สมัครสมาชิก
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="displayName">ชื่อที่แสดง</Label>
                  <Input
                    id="displayName"
                    placeholder="เช่น เจ"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>เป้าหมายหลัก</Label>
                  <div className="grid grid-cols-3 gap-1 rounded-2xl bg-fill/[0.07] p-1">
                    {(
                      [
                        { id: 'cut', label: 'ลดไขมัน' },
                        { id: 'maintain', label: 'คงน้ำหนัก' },
                        { id: 'bulk', label: 'เพิ่มกล้าม' },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoalType(g.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                          goalType === g.id
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">อีเมล</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">รหัสผ่าน</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="อย่างน้อย 8 ตัวอักษร"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div className="rounded-2xl bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
                {errorMsg}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy
                ? 'กำลังดำเนินการ...'
                : mode === 'login'
                  ? 'เข้าสู่ระบบ'
                  : 'สร้างบัญชี'}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2.5 text-muted-foreground">หรือ</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOAuthUnavailable('Apple')}
            >
              Apple
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOAuthUnavailable('Google')}
            >
              Google
            </Button>
          </div>

          <button
            type="button"
            onClick={() => void navigate({ to: '/' })}
            className="min-h-[44px] w-full text-center text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            ใช้งานต่อโดยไม่สร้างบัญชี
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
