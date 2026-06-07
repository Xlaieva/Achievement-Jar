import { FoodConfig, FoodInventory, FoodType } from '../types';

export const FOOD_CONFIGS: Record<FoodType, FoodConfig> = {
  apple:     { emoji: '🍎', label: '苹果',   affectionGain: 3 },
  carrot:    { emoji: '🥕', label: '胡萝卜', affectionGain: 5 },
  drumstick: { emoji: '🍗', label: '鸡腿',   affectionGain: 8 },
  cake:      { emoji: '🎂', label: '蛋糕',   affectionGain: 12 },
  candy:     { emoji: '🍬', label: '糖果',   affectionGain: 6 },
};

export const EMPTY_INVENTORY: FoodInventory = {
  apple: 0, carrot: 0, drumstick: 0, cake: 0, candy: 0,
};

export const ALL_FOOD_TYPES: FoodType[] = ['apple', 'carrot', 'drumstick', 'cake', 'candy'];

export function randomFood(): FoodType {
  return ALL_FOOD_TYPES[Math.floor(Math.random() * ALL_FOOD_TYPES.length)];
}
