import type {
  HapticImpactStyle,
  HapticNotificationType,
  HapticsService,
} from '../types';

const IMPACT_MS: Record<HapticImpactStyle, number> = {
  light: 12,
  medium: 25,
  heavy: 45,
};

const NOTIFICATION_PATTERN: Record<HapticNotificationType, number[]> = {
  success: [20, 40, 35],
  warning: [30, 50, 30],
  error: [50, 40, 50, 40, 60],
};

export class WebHapticsService implements HapticsService {
  async impact(style: HapticImpactStyle = 'light'): Promise<void> {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(IMPACT_MS[style]);
      } catch {
        // Ignore unsupported browser haptic errors
      }
    }
  }

  async notification(type: HapticNotificationType): Promise<void> {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(NOTIFICATION_PATTERN[type]);
      } catch {
        // Ignore unsupported browser haptic errors
      }
    }
  }

  async vibrate(durationMs = 200): Promise<void> {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(durationMs);
      } catch {
        // Ignore
      }
    }
  }
}
