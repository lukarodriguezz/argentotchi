jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter');

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: {
    HIGH: 4,
  },
  SchedulableTriggerInputTypes: {
    TIME_INTERVAL: 'timeInterval',
  },
}));

jest.mock('expo-crypto', () => ({
  digestStringAsync: jest.fn().mockResolvedValue('fake-hash'),
  CryptoDigestAlgorithm: {
    SHA256: 'SHA-256',
  },
}));

jest.mock('expo-device', () => ({
  isDevice: true,
}));

jest.mock('expo-sensors', () => ({
  Accelerometer: {
    addListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
    setUpdateInterval: jest.fn(),
  },
}));

jest.mock('expo-blur', () => ({
  BlurView: ({ children }) => children,
}));

// Mock Reanimated & Gesture Handler
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-gesture-handler', () => ({
  Gesture: {
    Tap: () => ({ onStart: jest.fn(), onUpdate: jest.fn(), onEnd: jest.fn() }),
    Pan: () => ({ onStart: jest.fn(), onUpdate: jest.fn(), onEnd: jest.fn() }),
    Exclusive: jest.fn(),
  },
  GestureDetector: ({ children }) => children,
  GestureHandlerRootView: ({ children }) => children,
}));
