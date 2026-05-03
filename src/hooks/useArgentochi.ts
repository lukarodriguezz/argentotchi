import { useCallback, useEffect } from 'react';
import {
  INITIAL_STATS,
  RECOVERY_AMOUNTS,
  STATS_CONFIG,
  Stats,
  StatKey,
  GrowthStage,
  EvolutionPath,
} from '../constants/gameConfig';
import { useGameState } from './useGameState';
import { useGameLoop } from './useGameLoop';
import { useGamePersistence } from './useGamePersistence';
import { playSound } from '../utils/sounds';
import { INVENTORY_ITEMS } from '../constants/inventoryConfig';

export interface ArgentochiGame {
  stats: Stats;
  characterState: string;
  message: string;
  performAction: (statKey: StatKey) => Promise<void>;
  isActionInProgress: boolean;
  activeAction: string | null;
  overallMood: number;
  isLoading: boolean;
  isDead: boolean;
  offlineMinutes: number;
  notificationsEnabled: boolean;
  pesos: number;
  inventory: Record<string, number>;
  age: number;
  stage: GrowthStage;
  evolutionPath: EvolutionPath;
  generation: number;
  priceMultiplier: number;
  reviveCarpi: () => Promise<void>;
  buyItem: (itemId: string) => void;
  useItem: (itemId: string) => void;
  petCarpi: () => void;
  setStats: (updater: Stats | ((prev: Stats) => Stats)) => void;
  setPesos: (updater: number | ((prev: number) => number)) => void;
  showFlash: (text: string, duration?: number) => void;
}

export const useArgentochi = (): ArgentochiGame => {
  const gameState = useGameState();

  const {
    stats,
    statsRef,
    setStats,
    setIsLoading,
    setIsDead,
    setOfflineMinutes,
    setMessage,
    updateMessageBasedOnStats,
    showFlash,
    isDead,
    isLoading,
    isActionInProgress,
    setIsActionInProgress,
    setActiveAction,
    pesos,
    setPesos,
    inventory,
    setInventory,
    age,
    setAge,
    stage,
    setStage,
    evolutionPath,
    setEvolutionPath,
    generation,
    setGeneration,
    priceMultiplier,
    setPriceMultiplier,
    avgStatsRef,
  } = gameState;

  const { notificationsEnabled, clearState, saveState } = useGamePersistence({
    statsRef,
    pesos,
    inventory,
    age,
    stage,
    evolutionPath,
    generation,
    priceMultiplier,
    setStats,
    setPesos,
    setInventory,
    setAge,
    setStage,
    setEvolutionPath,
    setGeneration,
    setPriceMultiplier,
    setIsLoading,
    setIsDead,
    setOfflineMinutes,
    setMessage,
  });

  useGameLoop({
    isLoading,
    isDead,
    age,
    stage,
    priceMultiplier,
    avgStatsRef,
    setIsDead,
    updateStats: setStats,
    setPesos,
    setAge,
    setStage,
    setEvolutionPath,
    setPriceMultiplier,
    onSave: saveState,
  });

  // ── Mensaje automático ────────────────────────────────────────────────────
  useEffect(() => {
    updateMessageBasedOnStats();
  }, [updateMessageBasedOnStats]);

  // ── Comprar objeto ────────────────────────────────────────────────────────
  const buyItem = useCallback(
    (itemId: string) => {
      const item = INVENTORY_ITEMS[itemId];
      if (!item) return;

      const currentCost = Math.ceil(item.cost * priceMultiplier);

      if (pesos < currentCost) {
        showFlash('¡No te alcanza ni para la sube, fiera! 💸', 2000);
        return;
      }

      setPesos((prev) => prev - currentCost);
      setInventory((prev) => ({
        ...prev,
        [itemId]: (prev[itemId] || 0) + 1,
      }));
      showFlash(`¡Compraste ${item.name}! 🇦🇷`, 2000);
    },
    [pesos, setPesos, setInventory, showFlash, priceMultiplier]
  );

  // ── Usar objeto ───────────────────────────────────────────────────────────
  const useItem = useCallback(
    (itemId: string) => {
      const item = INVENTORY_ITEMS[itemId];
      if (!item || !inventory[itemId] || inventory[itemId] <= 0) return;

      // Restar del inventario
      setInventory((prev) => ({
        ...prev,
        [itemId]: prev[itemId] - 1,
      }));

      // Aplicar efectos a los stats
      setStats((prev) => {
        const next = { ...prev };
        for (const [stat, amount] of Object.entries(item.effects)) {
          const k = stat as StatKey;
          next[k] = Math.min(100, Math.max(0, next[k] + (amount || 0)));
        }
        return next;
      });

      showFlash(item.useMessage, 4000);
      saveState();
    },
    [inventory, setInventory, setStats, showFlash, saveState]
  );

  // ── Acariciar a Carpi ─────────────────────────────────────────────────────
  const petCarpi = useCallback(() => {
    if (isDead) return;
    setStats((prev) => ({
      ...prev,
      fun: Math.min(100, prev.fun + 1),
    }));
  }, [isDead, setStats]);

  // ── Ejecutar acción ───────────────────────────────────────────────────────
  const performAction = useCallback(
    async (statKey: StatKey) => {
      if (isActionInProgress || isDead) return;

      const actionStateMap: Record<StatKey, string> = {
        hunger: 'eating',
        hygiene: 'bathing',
        fun: 'playing',
        sleep: 'sleeping_action',
      };

      setIsActionInProgress(true);
      setActiveAction(actionStateMap[statKey]);
      playSound(statKey);

      await new Promise((resolve) =>
        setTimeout(resolve, STATS_CONFIG[statKey].actionDuration)
      );

      setStats((prev) => ({
        ...prev,
        [statKey]: Math.min(100, prev[statKey] + RECOVERY_AMOUNTS[statKey]),
      }));

      saveState();
      showFlash(STATS_CONFIG[statKey].messages.action, 3000);
      setActiveAction(null);
      setIsActionInProgress(false);
    },
    [isActionInProgress, isDead, setStats, saveState, showFlash, setIsActionInProgress, setActiveAction]
  );

  // ── Revivir a Carpi ───────────────────────────────────────────────────────
  const reviveCarpi = useCallback(async () => {
    // Herencia: conservamos 10% de los pesos y aumentamos generación
    const legacyPesos = Math.floor(pesos * 0.1);
    const nextGen = generation + 1;

    await clearState();
    setStats({ ...INITIAL_STATS });
    setPesos(100 + legacyPesos);
    setInventory({});
    setAge(0);
    setStage('baby');
    setEvolutionPath('normal');
    setGeneration(nextGen);
    setPriceMultiplier(1.0); // Reforma Monetaria 2.0
    setIsDead(false);
    setOfflineMinutes(0);
    playSound('revive');
    showFlash(`¡Reforma Monetaria! Generación ${nextGen} comenzó con $${legacyPesos} de herencia. 🇦🇷`, 5000);
  }, [clearState, setStats, setIsDead, setOfflineMinutes, showFlash, pesos, generation, setPesos, setInventory, setAge, setStage, setEvolutionPath, setGeneration, setPriceMultiplier]);

  return {
    ...gameState,
    notificationsEnabled,
    performAction,
    reviveCarpi,
    buyItem,
    useItem,
    petCarpi,
    setStats,
    setPesos,
    showFlash,
  };
};
