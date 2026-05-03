import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { THRESHOLDS, TICK_INTERVAL, DECAY_PER_TICK, Stats, StatKey } from '../constants/gameConfig';

// ── Configuración de cómo se muestran las notificaciones ──────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

interface NotificationContent {
  title: string;
  body: string;
}

const NOTIF_CONTENT: Record<StatKey, { low: NotificationContent; critical: NotificationContent }> = {
  hunger: {
    low: {
      title: '🧉 Carpi necesita mate',
      body: 'Se le va el combustible... ¡un matecito rápido!',
    },
    critical: {
      title: '🧉 ¡SOS MATE O MUERO!',
      body: '¡Carpi está sin mate! ¡Emergencia nacional, che!',
    },
  },
  hygiene: {
    low: {
      title: '🚿 Carpi huele raro',
      body: 'Le falta un bañito. No mucho, pero algo...',
    },
    critical: {
      title: '🚿 ¡CARPI ES UN CHIQUERO!',
      body: '¡Está más sucio que canilla de hospital! ¡Bañalo ya!',
    },
  },
  fun: {
    low: {
      title: '⚽ Carpi se aburre',
      body: 'Necesita un picadito. Aunque sea de barrio...',
    },
    critical: {
      title: '⚽ ¡CARPI EN MODO BOSTERO TRISTE!',
      body: '¡Se aburre más que en una cola del ANSES! ¡Dale pelota!',
    },
  },
  sleep: {
    low: {
      title: '💤 Carpi tiene sueño',
      body: 'La siesta es sagrada, che. Un ratito nomás.',
    },
    critical: {
      title: '💤 ¡CARPI SE CAE DE SUEÑO!',
      body: '¡No aguanta más! ¡Dejalo descansar, pibe!',
    },
  },
};

// ── Pedir permisos de notificación ───────────────────────────────────────────
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (!Device.isDevice) {
    // En emulador no se pueden recibir notificaciones push reales
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('argentochi', {
      name: 'Argentochi alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#74ACDF',
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
};

// ── Cancelar TODAS las notificaciones programadas ────────────────────────────
export const cancelAllNotifications = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

/**
 * Programa notificaciones para todos los stats según su valor actual.
 * Se llama cuando la app va a background, para alertar al usuario.
 *
 * @param {Stats} stats - { hunger, hygiene, fun, sleep } (valores 0-100)
 */
export const scheduleStatNotifications = async (stats: Stats): Promise<void> => {
  await cancelAllNotifications();

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  const statKeys = Object.keys(stats) as StatKey[];

  for (const key of statKeys) {
    const currentValue = stats[key];
    const decayPerMs = DECAY_PER_TICK[key] / TICK_INTERVAL;

    // Calcular cuándo llegará al threshold LOW (si no está ya)
    if (currentValue > THRESHOLDS.low) {
      const msUntilLow = (currentValue - THRESHOLDS.low) / decayPerMs;
      if (msUntilLow > 5000) { // al menos 5s en el futuro
        await Notifications.scheduleNotificationAsync({
          content: {
            title: NOTIF_CONTENT[key].low.title,
            body: NOTIF_CONTENT[key].low.body,
            data: { stat: key, level: 'low' },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: Math.round(msUntilLow / 1000),
            repeats: false,
          },
        });
      }
    }

    // Calcular cuándo llegará a CRITICAL
    if (currentValue > THRESHOLDS.critical) {
      const msUntilCritical = (currentValue - THRESHOLDS.critical) / decayPerMs;
      if (msUntilCritical > 5000) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: NOTIF_CONTENT[key].critical.title,
            body: NOTIF_CONTENT[key].critical.body,
            data: { stat: key, level: 'critical' },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: Math.round(msUntilCritical / 1000),
            repeats: false,
          },
        });
      }
    }
  }
};
