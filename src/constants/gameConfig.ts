export type StatKey = 'hunger' | 'hygiene' | 'fun' | 'sleep';
export type GrowthStage = 'baby' | 'teen' | 'adult';
export type EvolutionPath = 'normal' | 'messi' | 'sindicalista' | 'bolichero';

export interface Stats {
  hunger: number;
  hygiene: number;
  fun: number;
  sleep: number;
}

export const AGE_THRESHOLDS = {
  TEEN: 50, // ticks para llegar a adolescente
  ADULT: 150, // ticks para evolucionar a adulto
};

export interface StatMessages {
  critical: string;
  low: string;
  action: string;
}

export interface StatConfigItem {
  label: string;
  icon: string;
  color: string;
  actionLabel: string;
  actionIcon: string;
  actionDuration: number;
  messages: StatMessages;
}

// ─── Estadísticas iniciales ────────────────────────────────────────────────
export const INITIAL_STATS: Stats = {
  hunger: 80,
  hygiene: 80,
  fun: 80,
  sleep: 80,
};

// ─── Decay por tick (cada TICK_INTERVAL ms) ────────────────────────────────
export const TICK_INTERVAL = 4000; // 4 segundos

export const DECAY_PER_TICK: Record<StatKey, number> = {
  hunger: 3.5,
  hygiene: 2.0,
  fun: 3.0,
  sleep: 2.5,
};

// ─── Recuperación al ejecutar una acción ───────────────────────────────────
export const RECOVERY_AMOUNTS: Record<StatKey, number> = {
  hunger: 40,
  hygiene: 42,
  fun: 38,
  sleep: 45,
};

// ─── Umbrales de alerta ────────────────────────────────────────────────────
export const THRESHOLDS = {
  critical: 20,
  low: 40,
};

// ─── Configuración de cada stat ────────────────────────────────────────────
export const STATS_CONFIG: Record<StatKey, StatConfigItem> = {
  hunger: {
    label: 'Mate',
    icon: '🧉',
    color: '#27AE60',
    actionLabel: 'Cebar mate',
    actionIcon: '🧉',
    actionDuration: 2200,
    messages: {
      critical: '¡Me muero de hambre, por la puta madre! ¡Cebame un mate YA!',
      low: '¡Che, no me dejes sin mate! Se me acaba el combustible...',
      action: '¡Mmmm, qué rico el amargo! ¡Gracias, pibe!',
    },
  },
  hygiene: {
    label: 'Limpieza',
    icon: '🚿',
    color: '#2980B9',
    actionLabel: 'Baño de gloria',
    actionIcon: '🚿',
    actionDuration: 2500,
    messages: {
      critical: '¡Estoy más sucio que canilla de hospital público! ¡Bañame!',
      low: '¡Uy, me huelo raro... algo pasó acá!',
      action: '¡Limpio como puchero nuevo! ¡Gracias, campeón!',
    },
  },
  fun: {
    label: 'Pelota',
    icon: '⚽',
    color: '#E67E22',
    actionLabel: 'Picadito',
    actionIcon: '⚽',
    actionDuration: 2000,
    messages: {
      critical: '¡Me aburro más que en una cola del ANSES! ¡Quiero jugar!',
      low: '¡Che, un picadito, loco! Aunque sea de barrio...',
      action: '¡Goool de Argentina! ¡Dale, dale, dale Albiceleste!',
    },
  },
  sleep: {
    label: 'Siesta',
    icon: '💤',
    color: '#8E44AD',
    actionLabel: 'Hacer siesta',
    actionIcon: '💤',
    actionDuration: 3000,
    messages: {
      critical: '¡La siesta es sagrada, loco! ¡Me caen los párpados!',
      low: '¡Bostezo de hincha viendo empate en el Monumental...',
      action: '¡Dormí como campeón del mundo! ¡Qué gloria!',
    },
  },
};

// ─── Frases de humor general ───────────────────────────────────────────────
export const MOOD_MESSAGES: string[] = [
  '¡Todo piola, che! 🐾',
  '¡De diez, pibe! ¡Un caño!',
  '¡Estoy más contento que Messi con la Copa!',
  '¡Qué lindo día para ser carpincho argentino!',
  '¡Vamos Argentina, carajo! 🇦🇷',
  '¡Cero drama, papá!',
  '¡Acá, tranca palanca!',
  '¡Más firme que rulo de estatua!',
  '¡La estamos rompiendo, fiera!',
];

export const IDLE_MESSAGES: string[] = [
  '¿Y vos qué mirás?',
  'Tap en los botones de abajo, no te quedés parado...',
  '¡Che, dale una mano!',
  'Soy Carpi, el carpincho más argentino del mundo 🐾',
  '¿Sale un asadito para después?',
  '¡No me fallés ahora, eh!',
  '¿Viste lo que fue ese gol?',
];
