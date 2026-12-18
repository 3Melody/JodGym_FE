# Capacitor Native Plugin Mapping

To wrap `JodGym_FE` into iOS & Android via Capacitor without modifying any `domain`, `infrastructure`, or `features` code:

1. `HapticsService` -> `@capacitor/haptics` (`Haptics.impact`, `Haptics.notification`, `Haptics.vibrate`)
2. `NotificationService` -> `@capacitor/local-notifications` (`LocalNotifications.schedule({ notifications: [{ id, schedule: { at: new Date(fireAtEpochMs) } }] })` and `LocalNotifications.cancel`)
3. `NetworkService` -> `@capacitor/network` (`Network.getStatus`, `Network.addListener('networkStatusChange')`)
4. `KeyValueStorageService` -> `@capacitor/preferences` (`Preferences.get`, `Preferences.set`, `Preferences.remove`)
