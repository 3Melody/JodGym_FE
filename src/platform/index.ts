import type {
  HapticsService,
  KeyValueStorageService,
  NetworkService,
  NotificationService,
} from './types';
import { WebHapticsService } from './web/web-haptics';
import { WebNetworkService } from './web/web-network';
import { WebNotificationService } from './web/web-notifications';
import { WebKeyValueStorageService } from './web/web-storage';

export interface PlatformBridge {
  haptics: HapticsService;
  notifications: NotificationService;
  network: NetworkService;
  storage: KeyValueStorageService;
}

export const platform: PlatformBridge = {
  haptics: new WebHapticsService(),
  notifications: new WebNotificationService(),
  network: new WebNetworkService(),
  storage: new WebKeyValueStorageService(),
};

export * from './types';
