import type { NetworkService, NetworkStatus } from '../types';

export class WebNetworkService implements NetworkService {
  async getStatus(): Promise<NetworkStatus> {
    const connected = typeof navigator !== 'undefined' ? navigator.onLine : true;
    return { connected };
  }

  subscribe(listener: (status: NetworkStatus) => void): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const onOnline = () => listener({ connected: true });
    const onOffline = () => listener({ connected: false });

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }
}
