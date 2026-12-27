export type GamePhase = 'lobby' | 'playing' | 'paused' | 'victory' | 'gameover';

export type BiomeId = 'meadow' | 'snow' | 'desert' | 'cherry' | 'ruins';

export type CompanionMode = 'follow' | 'attack' | 'stay';

export type ItemId =
  | 'wood'
  | 'stone'
  | 'iron_ore'
  | 'cherry_petal'
  | 'snow_crystal'
  | 'desert_gem'
  | 'monster_core'
  | 'berry'
  | 'potion'
  | 'wood_sword'
  | 'iron_sword'
  | 'crystal_sword'
  | 'wood_axe'
  | 'iron_axe'
  | 'wood_pickaxe'
  | 'iron_pickaxe'
  | 'crafting_table'
  | 'alpha_trophy';

export interface ItemDef {
  id: ItemId;
  name: string;
  hindi: string;
  category: 'resource' | 'tool' | 'weapon' | 'food' | 'station' | 'trophy';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  damage?: number;
  chopPower?: number;
  minePower?: number;
  heal?: number;
  desc: string;
}

export const ITEMS: Record<ItemId, ItemDef> = {
  wood: { id: 'wood', name: 'Oak Wood', hindi: 'लकड़ी', category: 'resource', rarity: 'common', desc: 'पेड़ काटकर मिलती है। टूल्स और क्राफ्टिंग में काम आती है।' },
  stone: { id: 'stone', name: 'Stone', hindi: 'पत्थर', category: 'resource', rarity: 'common', desc: 'चट्टान और खदान से खोदने पर मिलता है।' },
  iron_ore: { id: 'iron_ore', name: 'Iron Ore', hindi: 'लोहा', category: 'resource', rarity: 'rare', desc: 'मजबूत स्वॉर्ड, एक्स और पिकैक्स बनाने के लिए।' },
  cherry_petal: { id: 'cherry_petal', name: 'Cherry Blossom', hindi: 'चेरी फूल', category: 'resource', rarity: 'rare', desc: 'चेरी बायोम के दुर्लभ चमकदार फूल।' },
  snow_crystal: { id: 'snow_crystal', name: 'Frost Crystal', hindi: 'बर्फ क्रिस्टल', category: 'resource', rarity: 'epic', desc: 'स्नो बायोम के ताकतवर मॉन्स्टर्स से मिलता है।' },
  desert_gem: { id: 'desert_gem', name: 'Desert Amber', hindi: 'डेजर्ट रत्न', category: 'resource', rarity: 'epic', desc: 'डेजर्ट बायोम के खज़ाने और राक्षसों का रत्न।' },
  monster_core: { id: 'monster_core', name: 'Monster Core', hindi: 'मॉन्स्टर कोर', category: 'resource', rarity: 'rare', desc: 'खतरनाक मॉन्स्टर्स और बॉस से गिरता है।' },
  berry: { id: 'berry', name: 'Wild Berries', hindi: 'जंगली बेरी', category: 'food', rarity: 'common', heal: 22, desc: 'तुरंत +22 HP वापस पाएं।' },
  potion: { id: 'potion', name: 'Health Elixir', hindi: 'हेल्थ पोशन', category: 'food', rarity: 'rare', heal: 65, desc: 'लड़ाई के बीच तुरंत +65 HP बढ़ाए।' },
  wood_sword: { id: 'wood_sword', name: 'Wood Sword', hindi: 'लकड़ी की तलवार', category: 'weapon', rarity: 'common', damage: 22, desc: 'शुरुआती लड़ाई के लिए हल्की तलवार।' },
  iron_sword: { id: 'iron_sword', name: 'Iron Sword', hindi: 'आयरन स्वॉर्ड', category: 'weapon', rarity: 'rare', damage: 38, desc: 'बांधियों और मॉन्स्टर्स के खिलाफ तेज़ वार।' },
  crystal_sword: { id: 'crystal_sword', name: 'Crystal Blade', hindi: 'क्रिस्टल स्वॉर्ड', category: 'weapon', rarity: 'legendary', damage: 64, desc: 'अल्फा बॉस को हराने वाली सबसे ताकतवर तलवार!' },
  wood_axe: { id: 'wood_axe', name: 'Wood Axe', hindi: 'लकड़ी की कुल्हाड़ी', category: 'tool', rarity: 'common', damage: 14, chopPower: 2, desc: 'पेड़ काटने के लिए तेज़ औज़ार।' },
  iron_axe: { id: 'iron_axe', name: 'Iron Axe', hindi: 'आयरन एक्स', category: 'tool', rarity: 'rare', damage: 24, chopPower: 3.5, desc: 'किसी भी बायोम के पेड़ झटपट काटे।' },
  wood_pickaxe: { id: 'wood_pickaxe', name: 'Wood Pickaxe', hindi: 'लकड़ी की पिकैक्स', category: 'tool', rarity: 'common', damage: 12, minePower: 2, desc: 'पत्थर और अयस्क खोदने के लिए।' },
  iron_pickaxe: { id: 'iron_pickaxe', name: 'Iron Pickaxe', hindi: 'आयरन पिकैक्स', category: 'tool', rarity: 'rare', damage: 20, minePower: 3.6, desc: 'बर्फ और आयरन क्रिस्टल आसानी से खोदे।' },
  crafting_table: { id: 'crafting_table', name: 'Crafting Table', hindi: 'क्राफ्टिंग टेबल', category: 'station', rarity: 'rare', desc: 'नए हथियार, टूल्स और पोशन बनाने के काम आए।' },
  alpha_trophy: { id: 'alpha_trophy', name: 'Alpha Crown', hindi: 'अल्फा बॉस ट्रॉफी', category: 'trophy', rarity: 'legendary', desc: 'साउथ गेट के सबसे खतरनाक बॉस को हराने का इनाम!' },
};

export interface InventorySlot {
  id: ItemId;
  count: number;
}

export interface CraftRecipe {
  id: string;
  out: ItemId;
  outCount: number;
  in: Array<{ id: ItemId; count: number }>;
}

export const RECIPES: CraftRecipe[] = [
  { id: 'r_table', out: 'crafting_table', outCount: 1, in: [{ id: 'wood', count: 4 }] },
  { id: 'r_iron_sword', out: 'iron_sword', outCount: 1, in: [{ id: 'wood', count: 2 }, { id: 'iron_ore', count: 3 }] },
  { id: 'r_iron_axe', out: 'iron_axe', outCount: 1, in: [{ id: 'wood', count: 2 }, { id: 'iron_ore', count: 2 }] },
  { id: 'r_iron_pick', out: 'iron_pickaxe', outCount: 1, in: [{ id: 'wood', count: 2 }, { id: 'stone', count: 2 }, { id: 'iron_ore', count: 2 }] },
  { id: 'r_potion', out: 'potion', outCount: 2, in: [{ id: 'berry', count: 2 }, { id: 'cherry_petal', count: 1 }] },
  { id: 'r_crystal_sword', out: 'crystal_sword', outCount: 1, in: [{ id: 'snow_crystal', count: 2 }, { id: 'desert_gem', count: 2 }, { id: 'monster_core', count: 2 }] },
];

export interface WorldLandmark {
  id: string;
  name: string;
  hindi: string;
  x: number;
  z: number;
  color: string;
  biome: BiomeId;
}

export const WORLD_SIZE = 280;
export const HALF_WORLD = WORLD_SIZE / 2;

export const LANDMARKS: WorldLandmark[] = [
  { id: 'town_hall', name: 'Town Hall', hindi: 'टाउन हॉल (सेंटर)', x: 0, z: 0, color: '#f59e0b', biome: 'meadow' },
  { id: 'east_gate', name: 'East Gate', hindi: 'ईस्ट गेट (चेरी बायोम)', x: 40, z: 0, color: '#f472b6', biome: 'cherry' },
  { id: 'south_gate', name: 'South Gate', hindi: 'साउथ गेट (डेंजर बॉस ज़ोन)', x: 0, z: 42, color: '#ef4444', biome: 'ruins' },
  { id: 'snow_biome', name: 'Snow Biome', hindi: 'स्नो बायोम (फ्रॉस्ट येती)', x: 0, z: -88, color: '#38bdf8', biome: 'snow' },
  { id: 'desert_biome', name: 'Desert Biome', hindi: 'डेजर्ट बायोम (रेत के राक्षस)', x: -88, z: 0, color: '#eab308', biome: 'desert' },
  { id: 'cherry_biome', name: 'Cherry Biome', hindi: 'चेरी ब्लॉसम बायोम', x: 88, z: 0, color: '#f9a8d4', biome: 'cherry' },
  { id: 'ruins_boss', name: 'Alpha Boss Arena', hindi: 'अल्फा ड्रैगन बॉस एरीना', x: 0, z: 96, color: '#dc2626', biome: 'ruins' },
];

export interface MinimapEntity {
  x: number;
  z: number;
  kind: 'monster' | 'boss' | 'npc' | 'companion' | 'tree' | 'ore';
}

export interface MinimapData {
  px: number;
  pz: number;
  yaw: number;
  entities: MinimapEntity[];
}

export interface HudSnapshot {
  phase: GamePhase;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNext: number;
  biome: BiomeId;
  biomeName: string;
  biomeHindi: string;
  companionName: string;
  companionHp: number;
  companionMaxHp: number;
  companionMode: CompanionMode;
  hotbar: Array<InventorySlot | null>; // 5 quick slots
  activeSlot: number;
  backpack: Array<InventorySlot | null>; // 20 slots with pictures!
  backpackOpen: boolean;
  mapOpen: boolean;
  craftingOpen: boolean;
  nearCraftTable: boolean;
  targetName: string | null;
  targetHpPct: number;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  monstersSlain: number;
  treesChopped: number;
  npcsDefeated: number;
  damageFlash: number;
  toastText: string | null;
  muted: boolean;
  px: number;
  pz: number;
}

export interface SavedPalStats {
  bestSlain: number;
  bestLevel: number;
  bossDefeated: boolean;
}

export const PAL_STORAGE_KEY = 'palworld_naitik_v1';

export function loadPalStats(): SavedPalStats {
  try {
    const r = localStorage.getItem(PAL_STORAGE_KEY);
    if (!r) return { bestSlain: 0, bestLevel: 1, bossDefeated: false };
    const p = JSON.parse(r) as Partial<SavedPalStats>;
    return {
      bestSlain: typeof p.bestSlain === 'number' ? p.bestSlain : 0,
      bestLevel: typeof p.bestLevel === 'number' ? p.bestLevel : 1,
      bossDefeated: Boolean(p.bossDefeated),
    };
  } catch {
    return { bestSlain: 0, bestLevel: 1, bossDefeated: false };
  }
}

export function savePalStats(s: SavedPalStats): void {
  try {
    localStorage.setItem(PAL_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}
