// src/types/index.ts

export type ContainerType = 'wood' | 'stone' | 'copper' | 'iron' | 'crystal' | 'glass' | 'stardust';

export interface ContainerConfig {
  type: ContainerType;
  label: string;
  capacity: number;
  jarColor: string;
  jarSecondaryColor: string;
  unlockRequirement: { fromContainer: ContainerType; count: number } | null;
}

export interface AchievementRecord {
  id: string;
  name: string;
  containerType: ContainerType;
  paperBallCount: number;
  lastRitualDate: string | null;
  streakDays: number;
  totalRituals: number;
  currentBatchIndex: number;
  createdAt: string;
}

export interface PaperNote {
  id: string;
  achievementId: string;
  date: string;
  content: string;
  isUserWritten: boolean;
  batchIndex: number;
}

export interface Companion {
  id: string;
  emoji: string;
  nickname: string;
  affection: number;
  affectionMax: number;
  isComplete: boolean;
}

export type FoodType = 'apple' | 'carrot' | 'drumstick' | 'cake' | 'candy';

export interface FoodConfig {
  emoji: string;
  label: string;
  affectionGain: number;
}

export interface FoodInventory {
  apple: number;
  carrot: number;
  drumstick: number;
  cake: number;
  candy: number;
}

export interface GlobalState {
  isOnboarded: boolean;
  unlockedContainers: ContainerType[];
  containerTotalBalls: Record<ContainerType, number>;
  recentSoupHistory: number[];
}

export interface PaperBallPosition {
  x: number;
  y: number;
  radius: number;
  color: string;
  wrinkleAngle: number;
}
