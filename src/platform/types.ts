export type HapticImpactStyle = 'light' | 'medium' | 'heavy';
export type HapticNotificationType = 'success' | 'warning' | 'error';

export interface HapticsService {
  impact(style?: HapticImpactStyle): Promise<void>;
  notification(type: HapticNotificationType): Promise<void>;
  vibrate(durationMs?: number): Promise<void>;
}

export interface ScheduleRestNotificationParams {
  id: string;
  fireAtEpochMs: number;
  title: string;
  body: string;
}

export interface NotificationService {
  requestPermission(): Promise<'granted' | 'denied' | 'unsupported'>;
  scheduleRestTimer(params: ScheduleRestNotificationParams): Promise<void>;
  cancelRestTimer(id: string): Promise<void>;
}

export interface NetworkStatus {
  connected: boolean;
}

export interface NetworkService {
  getStatus(): Promise<NetworkStatus>;
  subscribe(listener: (status: NetworkStatus) => void): () => void;
}

export interface KeyValueStorageService {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  ensurePersistentStorage(): Promise<boolean>;
}
