// achievementEngine.ts
import { Achievement, UserAchievementState, UserProgress } from '../types/type';

/**
 * 更新用户进度并检测是否解锁新成就
 * @param achievement 正在配置的成就规则
 * @param currentState 用户当前的成就进度状态
 * @param increment 进度增量（默认完成一次任务加 1）
 * @returns 更新后的进度状态，以及一个布尔值表示“本次操作是否刚刚触发了解锁”
 */
export const updateProgress = (
  achievement: Achievement,
  currentState: UserAchievementState,
  increment: number = 1
): { nextState: UserAchievementState; justUnlocked: boolean } => {
  
  const id = achievement.id;
  // 如果用户之前没有这个成就的进度，初始化一个
  const currentProgress: UserProgress = currentState[id] || {
    currentValue: 0,
    isUnlocked: false,
  };

  // 如果已经解锁了，直接返回原状态，不做处理
  if (currentProgress.isUnlocked) {
    return { nextState: currentState, justUnlocked: false };
  }

  // 1. 计算新进度
  const nextValue = currentProgress.currentValue + increment;
  
  // 2. 判定是否达到解锁条件
  const isNowUnlocked = nextValue >= achievement.targetValue;

  // 3. 组装新的进度对象
  const nextProgress: UserProgress = {
    currentValue: nextValue,
    isUnlocked: isNowUnlocked,
    unlockedAt: isNowUnlocked ? new Date().toISOString() : undefined,
  };

  return {
    nextState: {
      ...currentState,
      [id]: nextProgress,
    },
    justUnlocked: isNowUnlocked, // 告诉前端要不要弹窗“恭喜解锁！”
  };
};