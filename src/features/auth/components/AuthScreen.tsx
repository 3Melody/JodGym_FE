import { useNavigate } from '@tanstack/react-router';
import { Cloud, ShieldCheck } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
      <Card>
        <CardHeader>
          <CardTitle>เชื่อมต่อบัญชี Cloud แล้ว</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            เข้าสู่ระบบในชื่อ <span className="font-semibold text-foreground">{user.email}</span>
          </p>
          <div className="flex gap-2">
            <Button onClick={() => void navigate({ to: '/' })} className="flex-1">
              กลับหน้าซ้อมเวท
            </Button>
            <Button
              variant="outline"
              onClick={() => void authApi.logout()}
            >
              ออกจากระบบ
            </Button>
          </div>
        </CardContent>
      </Card>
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
          : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ (คุณยังใช้งานโหมดออฟไลน์ในเครื่องได้เต็มรูปแบบ)',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleNativeOAuthPrompt(provider: 'google' | 'apple') {
    setErrorMsg(
      provider === 'apple'
        ? 'Sign in with Apple พร้อมเชื่อมต่อ ID Token บน Capacitor iOS (@capacitor-community/apple-sign-in) ไปยัง POST /api/v1/auth/oauth/apple'
        : 'Google Sign-In พร้อมเชื่อมต่อ ID Token ไปยัง POST /api/v1/auth/oauth/google เมื่อตั้งค่า GOOGLE_CLIENT_ID',
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3.5 text-xs text-emerald-200 flex items-start gap-2.5">
        <Cloud className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">ซิงก์ข้อมูลออฟไลน์ขึ้น Cloud อัตโนมัติ</p>
          <p className="text-emerald-200/80 mt-0.5">
            เซสชันการซ้อมและรายการอาหารที่คุณบันทึกไว้ในโหมดออฟไลน์จะถูกย้ายและซิงก์เข้าบัญชีของคุณทันทีหลังเข้าสู่ระบบ
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-background text-foreground shadow-xs'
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
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground'
              }`}
            >
              สมัครสมาชิกใหม่
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="displayName">ชื่อที่แสดง</Label>
                  <Input
                    id="displayName"
                    placeholder="เช่น โค้ชเจ / นักกล้ามสายคลีน"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>เป้าหมายหลัก (Goal)</Label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'cut', label: 'ลดไขมัน (Cut)' },
                        { id: 'maintain', label: 'คงน้ำหนัก' },
                        { id: 'bulk', label: 'เพิ่มกล้าม (Bulk)' },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoalType(g.id)}
                        className={`rounded-lg border py-2 px-2 text-xs font-medium transition-colors ${
                          goalType === g.id
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-border bg-background text-muted-foreground'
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
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy
                ? 'กำลังดำเนินการ...'
                : mode === 'login'
                  ? 'เข้าสู่ระบบและซิงก์ข้อมูล'
                  : 'สร้างบัญชีและซิงก์ข้อมูล'}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                หรือเข้าสู่ระบบด้วย (App Store Ready)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleNativeOAuthPrompt('apple')}
            >
              Sign in with Apple
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleNativeOAuthPrompt('google')}
            >
              Google
            </Button>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              เข้ายิมไม่มีเน็ต?
            </span>
            <button
              type="button"
              onClick={() => void navigate({ to: '/' })}
              className="font-semibold text-primary hover:underline"
            >
              ใช้งานโหมดออฟไลน์ต่อทันที →
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
