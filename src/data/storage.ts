import AsyncStorage from '@react-native-async-storage/async-storage';
import { AchievementRecord, Companion, FoodInventory, GlobalState, PaperNote, ContainerType } from '../types';
import { EMPTY_INVENTORY } from './foodConfig';

const KEYS = {
  achievements: '@jar:achievements',
  notes: '@jar:notes',
  companions: '@jar:companions',
  foodInventory: '@jar:food',
  globalState: '@jar:global',
};

const DEFAULT_GLOBAL: GlobalState = {
  isOnboarded: false,
  unlockedContainers: ['wood'],
  containerTotalBalls: { wood: 0, stone: 0, copper: 0, iron: 0, crystal: 0, glass: 0, stardust: 0 },
  recentSoupHistory: [],
};

// ─── Generic helpers ──────────────────────────────────────────────
async function getJSON<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

async function setJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// ─── Global State ─────────────────────────────────────────────────
export async function loadGlobalState(): Promise<GlobalState> {
  const saved = await getJSON<GlobalState>(KEYS.globalState);
  if (!saved) return DEFAULT_GLOBAL;
  return {
    ...DEFAULT_GLOBAL,
    ...saved,
    containerTotalBalls: { ...DEFAULT_GLOBAL.containerTotalBalls, ...saved.containerTotalBalls },
  };
}

export async function saveGlobalState(state: GlobalState): Promise<void> {
  await setJSON(KEYS.globalState, state);
}

// ─── Achievements ─────────────────────────────────────────────────
export async function loadAchievements(): Promise<AchievementRecord[]> {
  return (await getJSON<AchievementRecord[]>(KEYS.achievements)) ?? [];
}

export async function saveAchievements(achievements: AchievementRecord[]): Promise<void> {
  await setJSON(KEYS.achievements, achievements);
}

export async function addAchievement(name: string): Promise<AchievementRecord> {
  const achievements = await loadAchievements();
  const record: AchievementRecord = {
    id: `ach_${Date.now()}`,
    name,
    containerType: 'wood',
    paperBallCount: 0,
    lastRitualDate: null,
    streakDays: 0,
    totalRituals: 0,
    currentBatchIndex: 0,
    createdAt: new Date().toISOString(),
  };
  await saveAchievements([...achievements, record]);
  return record;
}

export async function updateAchievement(updated: AchievementRecord): Promise<void> {
  const achievements = await loadAchievements();
  await saveAchievements(achievements.map(a => a.id === updated.id ? updated : a));
}

// ─── Paper Notes ──────────────────────────────────────────────────
export async function loadNotes(): Promise<PaperNote[]> {
  return (await getJSON<PaperNote[]>(KEYS.notes)) ?? [];
}

export async function saveNotes(notes: PaperNote[]): Promise<void> {
  await setJSON(KEYS.notes, notes);
}

export async function addNote(achievementId: string, content: string, isUserWritten: boolean, batchIndex: number): Promise<PaperNote> {
  const notes = await loadNotes();
  const today = todayString();
  const note: PaperNote = {
    id: `note_${Date.now()}`,
    achievementId,
    date: today,
    content,
    isUserWritten,
    batchIndex,
  };
  await saveNotes([...notes, note]);
  return note;
}

export async function getNotesForAchievement(achievementId: string): Promise<PaperNote[]> {
  const all = await loadNotes();
  return all.filter(n => n.achievementId === achievementId);
}

// ─── Companions ───────────────────────────────────────────────────
export async function loadCompanions(): Promise<Companion[]> {
  return (await getJSON<Companion[]>(KEYS.companions)) ?? [];
}

export async function saveCompanions(companions: Companion[]): Promise<void> {
  await setJSON(KEYS.companions, companions);
}

export async function addCompanion(emoji: string, nickname: string): Promise<Companion> {
  const companions = await loadCompanions();
  const companion: Companion = {
    id: `cmp_${Date.now()}`,
    emoji,
    nickname,
    affection: 0,
    affectionMax: 100,
    isComplete: false,
  };
  await saveCompanions([...companions, companion]);
  return companion;
}

export async function updateCompanion(updated: Companion): Promise<void> {
  const companions = await loadCompanions();
  await saveCompanions(companions.map(c => c.id === updated.id ? updated : c));
}

// ─── Food Inventory ───────────────────────────────────────────────
export async function loadFoodInventory(): Promise<FoodInventory> {
  const saved = await getJSON<FoodInventory>(KEYS.foodInventory);
  return saved ? { ...EMPTY_INVENTORY, ...saved } : { ...EMPTY_INVENTORY };
}

export async function saveFoodInventory(inv: FoodInventory): Promise<void> {
  await setJSON(KEYS.foodInventory, inv);
}

// ─── Utility ──────────────────────────────────────────────────────
export function todayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}

export async function exportAllData(): Promise<string> {
  const [achievements, notes, companions, food, global] = await Promise.all([
    loadAchievements(),
    loadNotes(),
    loadCompanions(),
    loadFoodInventory(),
    loadGlobalState(),
  ]);
  return JSON.stringify({ achievements, notes, companions, food, global }, null, 2);
}
