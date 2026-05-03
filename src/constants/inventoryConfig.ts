import { StatKey } from './gameConfig';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  effects: Partial<Record<StatKey, number>>;
  useMessage: string;
}

export const INVENTORY_ITEMS: Record<string, InventoryItem> = {
  polenta: {
    id: 'polenta',
    name: 'Polenta "Precios Cuidados"',
    description: 'Sabor a justicia social. Económica y rendidora.',
    cost: 15,
    icon: '🥣',
    effects: { hunger: 30, fun: -10 },
    useMessage: '¡Comí polenta! Me siento militando un modelo.',
  },
  chori: {
    id: 'chori',
    name: 'Chori de Marcha',
    description: 'Con chimichurri radioactivo. Un clásico de la 9 de Julio.',
    cost: 50,
    icon: '🌭',
    effects: { hunger: 50, hygiene: -20 },
    useMessage: '¡Tremendo chori! Me dieron ganas de pedir un plan.',
  },
  pizza_champagne: {
    id: 'pizza_champagne',
    name: 'Pizza con Champagne',
    description: 'Sátira de los 90s. El 1 a 1 vive en tu corazón.',
    cost: 500,
    icon: '🍾',
    effects: { hunger: 60, fun: 40 },
    useMessage: '¡A lo Menem! Me siento en un vuelo a la estratósfera.',
  },
  jabon_federal: {
    id: 'jabon_federal',
    name: 'Jabón Federal',
    description: 'Raspa pero limpia. El que usaba tu abuela en el piletón.',
    cost: 30,
    icon: '🧼',
    effects: { hygiene: 40 },
    useMessage: '¡Quedé joya! Olor a limpio de antes.',
  },
  riachuelo: {
    id: 'riachuelo',
    name: 'Agua del Riachuelo',
    description: 'Un chapuzón mutante. Te pagan por usarla.',
    cost: -50, // Te pagan!
    icon: '☣️',
    effects: { hygiene: -50, fun: 10 },
    useMessage: '¡Ufff! Me creció un dedo nuevo, pero estuvo divertido.',
  },
  dolar_blue: {
    id: 'dolar_blue',
    name: 'Dólar Blue',
    description: 'Paz mental y euforia. La verdadera moneda nacional.',
    cost: 1200,
    icon: '💵',
    effects: { fun: 80, sleep: 20 },
    useMessage: '¡Compré verdes! Chau inflación, hola primer mundo.',
  },
  bailando: {
    id: 'bailando',
    name: 'Entrada al Bailando',
    description: 'Escándalos en vivo. Para ver a Marcelo de cerca.',
    cost: 300,
    icon: '📺',
    effects: { fun: 50, sleep: -15 },
    useMessage: '¡Escándalo total! ¡Puntaje ideal para Carpi!',
  },
  colchon_campaña: {
    id: 'colchon_campaña',
    name: 'Colchón de Campaña',
    description: 'Lleno de promesas vacías, pero sorprendentemente cómodo.',
    cost: 100,
    icon: '🛌',
    effects: { sleep: 60, fun: -10 },
    useMessage: 'Dormí sobre promesas. Un poco duro, pero servible.',
  },
};
