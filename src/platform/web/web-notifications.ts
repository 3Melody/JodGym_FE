import type {
  NotificationService,
  ScheduleRestNotificationParams,
} from '../types';

/**
 * Web Notification Adapter with scheduled timeout + Web Audio gym-bell chime.
 * Ready to swap 1:1 with `@capacitor/local-notifications` on iOS/Android.
 */
export class WebNotificationService implements NotificationService {
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  async requestPermission(): Promise<'granted' | 'denied' | 'unsupported'> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    if (Notification.permission === 'granted') {
      return 'granted';
    }
    const result = await Notification.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  }

  private playGymChime(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.66, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
      setTimeout(() => void ctx.close(), 600);
    } catch {
      // Audio autoplay blocked — safe to ignore
    }
  }

  async scheduleRestTimer(params: ScheduleRestNotificationParams): Promise<void> {
    await this.cancelRestTimer(params.id);
    const delayMs = Math.max(0, params.fireAtEpochMs - Date.now());

    const handle = setTimeout(() => {
      this.timers.delete(params.id);
      this.playGymChime();

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(params.title, {
            body: params.body,
            tag: params.id,
            silent: false,
          });
        } catch {
          // Ignore mobile browser constructor restriction
        }
      }
    }, delayMs);

    this.timers.set(params.id, handle);
  }

  async cancelRestTimer(id: string): Promise<void> {
    const existing = this.timers.get(id);
    if (existing !== undefined) {
      clearTimeout(existing);
      this.timers.delete(id);
    }
  }
}
