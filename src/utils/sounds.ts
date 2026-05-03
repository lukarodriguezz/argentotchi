import { Audio } from 'expo-av';
import { StatKey } from '../constants/gameConfig';

const SOUNDS: Record<string, any> = {
  hunger: require('../../assets/sounds/mate.mp3'),
  hygiene: require('../../assets/sounds/shower.mp3'),
  fun: require('../../assets/sounds/goal.mp3'),
  sleep: require('../../assets/sounds/snore.mp3'),
  death: require('../../assets/sounds/death.mp3'),
  revive: require('../../assets/sounds/revive.mp3'),
};

let bgmInstance: Audio.Sound | null = null;

export const playSound = async (key: string) => {
  try {
    if (!SOUNDS[key]) return;
    const { sound } = await Audio.Sound.createAsync(SOUNDS[key]);
    await sound.playAsync();
    
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
  } catch (error) {
    console.warn('[Argentochi] Error reproduciendo sonido:', error);
  }
};

export const startBGM = async () => {
  try {
    if (bgmInstance) return;
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/sounds/ambient_lofi.mp3'),
      { isLooping: true, volume: 0.3 }
    );
    bgmInstance = sound;
    await bgmInstance.playAsync();
  } catch (error) {
    console.warn('[Argentochi] Error BGM:', error);
  }
};

export const stopBGM = async () => {
  if (bgmInstance) {
    await bgmInstance.stopAsync();
    await bgmInstance.unloadAsync();
    bgmInstance = null;
  }
};
