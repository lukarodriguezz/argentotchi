import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Stats, INITIAL_STATS, GrowthStage, EvolutionPath } from '../constants/gameConfig';
import { saveState, loadState, clearState } from '../utils/persistence';
import {
  requestNotificationPermissions,
  scheduleStatNotifications,
  cancelAllNotifications,
} from '../utils/notifications';

interface UseGamePersistenceProps {
  statsRef: React.MutableRefObject<Stats>;
  pesos: number;
  inventory: Record<string, number>;
  age: number;
  stage: GrowthStage;
  evolutionPath: EvolutionPath;
  generation: number;
  priceMultiplier: number;
  setStats: (stats: Stats) => void;
  setPesos: (pesos: number) => void;
  setInventory: (inv: Record<string, number>) => void;
  setAge: (age: number) => void;
  setStage: (stage: GrowthStage) => void;
  setEvolutionPath: (path: EvolutionPath) => void;
  setGeneration: (gen: number) => void;
  setPriceMultiplier: (mult: number) => void;
  setIsLoading: (loading: boolean) => void;
  setIsDead: (dead: boolean) => void;
  setOfflineMinutes: (minutes: number) => void;
  setMessage: (message: string) => void;
}

export const useGamePersistence = ({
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
}: UseGamePersistenceProps) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // ── Carga inicial ──────────────────────────────────────────────────────────
  useEffect(() => {
    const initialize = async () => {
      const {
        stats: loaded,
        pesos: loadedPesos,
        inventory: loadedInventory,
        age: loadedAge,
        stage: loadedStage,
        evolutionPath: loadedPath,
        generation: loadedGen,
        priceMultiplier: loadedMult,
        isDead: dead,
        offlineMinutes: minutes,
        isFirstRun,
        isTampered,
      } = await loadState();

      if (isTampered) {
        setMessage('¡Epa! No toqués los archivos, fiera. Reseteamos por vivos.');
      }

      if (dead || isTampered) {
        setStats({ ...INITIAL_STATS });
        setPesos(100);
        setInventory({});
        setAge(0);
        setStage('baby');
        setEvolutionPath('normal');
        setGeneration(isTampered ? 1 : loadedGen); 
        setPriceMultiplier(1.0); 
        setIsDead(!isTampered); // Si es tampered, no está muerto, solo reseteado
        setOfflineMinutes(minutes || 0);
        setIsLoading(false);
        return;
      }

      setStats(loaded);
      setPesos(loadedPesos);
      setInventory(loadedInventory);
      setAge(loadedAge);
      setStage(loadedStage);
      setEvolutionPath(loadedPath);
      setGeneration(loadedGen);
      setPriceMultiplier(loadedMult);

      if (isFirstRun) {
        setMessage('¡Hola che! Soy Carpi 🐾 ¡Cuidame bien!');
      } else {
        const mins = minutes || 0;
        setMessage(
          mins < 2
            ? '¡Bienvenido de vuelta! ¡Qué rápido volviste!'
            : `¡Tardaste ${mins} minutos! ¿Qué pasó, me dejaste solo?`
        );
      }

      const granted = await requestNotificationPermissions();
      setNotificationsEnabled(granted);
      await cancelAllNotifications();
      setIsLoading(false);
    };

    initialize();
  }, [setStats, setPesos, setInventory, setAge, setStage, setEvolutionPath, setGeneration, setPriceMultiplier, setIsDead, setOfflineMinutes, setIsLoading, setMessage]);

  // ── AppState: foreground ↔ background ────────────────────────────────────
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = nextState;

      if (
        (prev === 'active' || prev === 'inactive') &&
        nextState === 'background'
      ) {
        await saveState(statsRef.current, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier);
        if (notificationsEnabled) {
          await scheduleStatNotifications(statsRef.current);
        }
      }

      if (
        prev === 'background' &&
        (nextState === 'active' || nextState === 'inactive')
      ) {
        await cancelAllNotifications();
        await saveState(statsRef.current, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier);
      }
    });

    return () => subscription.remove();
  }, [notificationsEnabled, statsRef, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier]);

  // ── Guardar en cleanup ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      saveState(statsRef.current, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier);
    };
  }, [statsRef, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier]);

  return {
    notificationsEnabled,
    clearState,
    saveState: () => saveState(statsRef.current, pesos, inventory, age, stage, evolutionPath, generation, priceMultiplier),
  };
};
