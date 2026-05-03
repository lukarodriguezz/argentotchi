import { useState, useCallback, useRef } from 'react';
import {
  INITIAL_STATS,
  STATS_CONFIG,
  THRESHOLDS,
  MOOD_MESSAGES,
  Stats,
  StatKey,
  GrowthStage,
  EvolutionPath,
} from '../constants/gameConfig';

export const useGameState = () => {
  const statsRef = useRef<Stats>({ ...INITIAL_STATS });
  const avgStatsRef = useRef<Stats>({ ...INITIAL_STATS });
  const [stats, setStats] = useState<Stats>({ ...INITIAL_STATS });
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [message, setMessage] = useState('¡Cargando a Carpi...');
  const [isActionInProgress, setIsActionInProgress] = useState(false);
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDead, setIsDead] = useState(false);
  const [offlineMinutes, setOfflineMinutes] = useState(0);
  const [pesos, setPesos] = useState(100);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  
  // Argentochi 2.0 State
  const [age, setAge] = useState(0);
  const [stage, setStage] = useState<GrowthStage>('baby');
  const [evolutionPath, setEvolutionPath] = useState<EvolutionPath>('normal');
  const [generation, setGeneration] = useState(1);
  const [priceMultiplier, setPriceMultiplier] = useState(1.0);

  const flashTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateStats = useCallback((updater: Stats | ((prev: Stats) => Stats)) => {
    const newStats = typeof updater === 'function' ? updater(statsRef.current) : updater;
    statsRef.current = newStats;
    setStats(newStats);
  }, []);

  const showFlash = useCallback((text: string, duration = 3000) => {
    if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    setFlashMessage(text);
    setMessage(text);
    flashTimeoutRef.current = setTimeout(() => setFlashMessage(null), duration);
  }, []);

  const updateMessageBasedOnStats = useCallback(() => {
    if (flashMessage || isLoading || isDead) return;

    const sorted = (Object.entries(stats) as [StatKey, number][]).sort(([, a], [, b]) => a - b);
    const [worstKey, worstVal] = sorted[0];

    if (worstVal < THRESHOLDS.critical) {
      setMessage(STATS_CONFIG[worstKey].messages.critical);
    } else if (worstVal < THRESHOLDS.low) {
      setMessage(STATS_CONFIG[worstKey].messages.low);
    } else {
      const idx = Math.floor(Date.now() / 8000) % MOOD_MESSAGES.length;
      setMessage(MOOD_MESSAGES[idx]);
    }
  }, [stats, flashMessage, isLoading, isDead]);

  const characterState = (() => {
    if (isDead) return 'dying';
    if (activeAction) return activeAction;

    const values = Object.values(stats);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    if (avg < 25) return 'dying';

    const sorted = (Object.entries(stats) as [StatKey, number][]).sort(([, a], [, b]) => a - b);
    const [worstKey, worstVal] = sorted[0];

    if (worstVal < THRESHOLDS.critical) {
      const map: Record<StatKey, string> = {
        hunger: 'hungry',
        hygiene: 'dirty',
        fun: 'bored',
        sleep: 'tired',
      };
      return map[worstKey];
    }

    return avg > 70 ? 'happy' : 'neutral';
  })();

  const overallMood = Math.round(
    Object.values(stats).reduce((a, b) => a + b, 0) / 4
  );

  return {
    stats,
    statsRef,
    setStats: updateStats,
    activeAction,
    setActiveAction,
    message,
    setMessage,
    isActionInProgress,
    setIsActionInProgress,
    flashMessage,
    showFlash,
    isLoading,
    setIsLoading,
    isDead,
    setIsDead,
    offlineMinutes,
    setOfflineMinutes,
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
    characterState,
    overallMood,
    updateMessageBasedOnStats,
  };
};
