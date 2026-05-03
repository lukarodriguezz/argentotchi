import { useEffect, useRef } from 'react';
import {
  TICK_INTERVAL,
  DECAY_PER_TICK,
  Stats,
  StatKey,
  GrowthStage,
  EvolutionPath,
  AGE_THRESHOLDS,
} from '../constants/gameConfig';

interface UseGameLoopProps {
  isLoading: boolean;
  isDead: boolean;
  age: number;
  stage: GrowthStage;
  priceMultiplier: number;
  avgStatsRef: React.MutableRefObject<Stats>;
  setIsDead: (dead: boolean) => void;
  updateStats: (updater: (prev: Stats) => Stats) => void;
  setPesos: (updater: (prev: number) => number) => void;
  setAge: (updater: (prev: number) => number) => void;
  setStage: (stage: GrowthStage) => void;
  setEvolutionPath: (path: EvolutionPath) => void;
  setPriceMultiplier: (updater: (prev: number) => number) => void;
  onSave: (stats: Stats) => void;
  saveEveryNTicks?: number;
}

export const useGameLoop = ({
  isLoading,
  isDead,
  age,
  stage,
  priceMultiplier,
  avgStatsRef,
  setIsDead,
  updateStats,
  setPesos,
  setAge,
  setStage,
  setEvolutionPath,
  setPriceMultiplier,
  onSave,
  saveEveryNTicks = 3,
}: UseGameLoopProps) => {
  const tickCountRef = useRef(0);
  const statsRef = useRef<Stats | null>(null);

  useEffect(() => {
    if (isLoading || isDead) return;

    const interval = setInterval(() => {
      tickCountRef.current += 1;

      updateStats((prev) => {
        const next = { ...prev };
        let anyDead = false;

        for (const key in prev) {
          const k = key as StatKey;
          const val = Math.max(0, prev[k] - DECAY_PER_TICK[k]);
          next[k] = val;
          if (val <= 0) anyDead = true;

          // Actualizar promedio histórico
          const currentAvg = avgStatsRef.current[k];
          avgStatsRef.current[k] = (currentAvg * (age + tickCountRef.current - 1) + val) / (age + tickCountRef.current);
        }

        if (anyDead) {
          setIsDead(true);
        }

        statsRef.current = next;
        return next;
      });

      // Inflación Progresiva (Cada 100 ticks sube un 2%)
      if (tickCountRef.current % 100 === 0) {
        setPriceMultiplier((prev) => Math.min(10, prev + 0.02));
      }

      // Envejecimiento y Evolución
      setAge((prev) => {
        const nextAge = prev + 1;
        
        if (stage === 'baby' && nextAge >= AGE_THRESHOLDS.TEEN) {
          setStage('teen');
        } else if (stage === 'teen' && nextAge >= AGE_THRESHOLDS.ADULT) {
          setStage('adult');
          // Lógica de 200 IQ para bifurcación de evolución
          const avgs = avgStatsRef.current;
          const totalAvg = (avgs.hunger + avgs.hygiene + avgs.fun + avgs.sleep) / 4;

          if (totalAvg > 85) {
            setEvolutionPath('messi');
          } else if (avgs.hunger > 80 && (avgs.hygiene < 40 || avgs.fun < 40)) {
            setEvolutionPath('sindicalista');
          } else if (avgs.fun > 80 && avgs.sleep < 40) {
            setEvolutionPath('bolichero');
          } else {
            setEvolutionPath('normal');
          }
        }
        
        return nextAge;
      });

      // Ingreso pasivo de pesos (Paritarias dinámicas)
      setPesos((prev) => {
        const baseIncome = 10 * priceMultiplier; // El sueldo base escala con la inflación
        
        // Bono de humor: determina si le ganás a la inflación
        // avg stats de 0-100 -> bonus de 0 a 20 pesos
        const moodScore = statsRef.current 
          ? Object.values(statsRef.current).reduce((a, b) => a + b, 0) / 4
          : 50;
        
        const moodBonus = (moodScore / 100) * 20 * priceMultiplier;
        
        return prev + Math.floor(baseIncome + moodBonus);
      });

      if (tickCountRef.current % saveEveryNTicks === 0 && statsRef.current) {
        onSave(statsRef.current);
      }
    }, TICK_INTERVAL);

    return () => clearInterval(interval);
  }, [isLoading, isDead, updateStats, setPesos, setIsDead, onSave, saveEveryNTicks, age, stage, setAge, setStage, setEvolutionPath, avgStatsRef, priceMultiplier, setPriceMultiplier]);
};
