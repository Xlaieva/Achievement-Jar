// types.ts

// 支持的成就触发类型
export type ConditionType = 'COUNT' | 'STREAK' | 'SPECIAL_DATE';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;          // 可以是 Emoji（如 '🏆'）或者图片库里的 key
  conditionType: ConditionType;
  targetValue: number;   // 达标线，比如 10 次、连续 7 天
}

export interface UserProgress {
  currentValue: number;  // 当前进度
  isUnlocked: boolean;   // 是否已解锁
  unlockedAt?: string;   // 解锁时间（ISO 字符串）
}

// 用户的整个成就墙状态
export interface UserAchievementState {
  [achievementId: string]: UserProgress;
}