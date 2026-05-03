import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import {
  INITIAL_STATS,
  DECAY_PER_TICK,
  TICK_INTERVAL,
  Stats,
  StatKey,
  GrowthStage,
  EvolutionPath,
} from '../constants/gameConfig';

const STORAGE_KEY = '@argentochi:state';
const INTEGRITY_SALT = 'che-carpi-no-toques-nada-fiera-2024';

interface SavedState {
  stats: Stats;
  pesos: number;
  inventory: Record<string, number>;
  age: number;
  stage: GrowthStage;
  evolutionPath: EvolutionPath;
  generation: number;
  priceMultiplier: number;
  savedAt: number;
  signature?: string; // Firma digital para integridad
}

export interface LoadResult {
  stats: Stats;
  pesos: number;
  inventory: Record<string, number>;
  age: number;
  stage: GrowthStage;
  evolutionPath: EvolutionPath;
  generation: number;
  priceMultiplier: number;
  isFirstRun: boolean;
  isDead: boolean;
  offlineMinutes: number;
  isTampered?: boolean; // Flag si se detectó alteración
}

/**
 * Genera una firma SHA-256 de los datos más un salt secreto.
 */
const generateSignature = async (data: Omit<SavedState, 'signature'>): Promise<string> => {
  const dataString = JSON.stringify(data) + INTEGRITY_SALT;
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    dataString
  );
};

/**
 * Guarda el estado actual de Carpi con firma de integridad.
 */
export const saveState = async (
  stats: Stats,
  pesos: number,
  inventory: Record<string, number>,
  age: number,
  stage: GrowthStage,
  evolutionPath: EvolutionPath,
  generation: number,
  priceMultiplier: number
): Promise<void> => {
  try {
    const payload: Omit<SavedState, 'signature'> = {
      stats,
      pesos,
      inventory,
      age,
      stage,
      evolutionPath,
      generation,
      priceMultiplier,
      savedAt: Date.now(),
    };

    const signature = await generateSignature(payload);
    const finalState: SavedState = { ...payload, signature };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(finalState));
  } catch (err) {
    console.warn('[Argentochi] Error guardando estado:', err);
  }
};

/**
 * Carga el estado de Carpi, verifica integridad y aplica decay offline.
 */
export const loadState = async (): Promise<LoadResult> => {
  const defaultReturn: LoadResult = {
    stats: { ...INITIAL_STATS },
    pesos: 100,
    inventory: {},
    age: 0,
    stage: 'baby',
    evolutionPath: 'normal',
    generation: 1,
    priceMultiplier: 1.0,
    isFirstRun: true,
    isDead: false,
    offlineMinutes: 0,
  };

  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultReturn;

    const savedData: SavedState = JSON.parse(raw);
    const { signature, ...payload } = savedData;

    // ── Verificar Integridad ────────────────────────────────────────────────
    if (signature) {
      const expectedSignature = await generateSignature(payload);
      if (signature !== expectedSignature) {
        console.error('[Argentochi] ¡ALERTA DE INTEGRIDAD! Datos alterados manualmente.');
        return { ...defaultReturn, isTampered: true, isFirstRun: false };
      }
    }

    const { stats, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier, savedAt } = payload;
    const now = Date.now();
    const elapsedMs = now - savedAt;
    const ticksPassed = elapsedMs / TICK_INTERVAL;

    const updatedStats = {} as Stats;
    let anyDead = false;

    for (const key in stats) {
      const k = key as StatKey;
      const decayed = stats[k] - DECAY_PER_TICK[k] * ticksPassed;
      const clamped = Math.max(0, decayed);
      updatedStats[k] = clamped;
      if (clamped <= 0) anyDead = true;
    }

    const newAge = (age || 0) + Math.floor(ticksPassed);
    const inflationIncrease = (ticksPassed / 100) * 0.02;
    const newPriceMultiplier = (priceMultiplier || 1.0) + inflationIncrease;

    return {
      stats: updatedStats,
      pesos: pesos || 100,
      inventory: inventory || {},
      age: newAge,
      stage: stage || 'baby',
      evolutionPath: evolutionPath || 'normal',
      generation: generation || 1,
      priceMultiplier: Math.min(10, newPriceMultiplier),
      isFirstRun: false,
      isDead: anyDead,
      offlineMinutes: Math.round(elapsedMs / 60000),
    };
  } catch (err) {
    console.warn('[Argentochi] Error cargando estado:', err);
    return defaultReturn;
  }
};

/**
 * Borra el estado guardado.
 */
export const clearState = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('[Argentochi] Error borrando estado:', err);
  }
};
