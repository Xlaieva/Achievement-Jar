import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Achievement, UserAchievementState } from './types/type';
import { updateProgress } from './utils/achievementEngine';

// 本地存储的 Key 值
const STORAGE_KEY = '@user_achievement_progress';

const MOCK_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_step', title: '迈出第一步', description: '完成 1 次任务', icon: '🌱', conditionType: 'COUNT', targetValue: 1 },
  { id: 'task_master', title: '任务大师', description: '累计完成 5 次任务', icon: '🔥', conditionType: 'COUNT', targetValue: 5 },
];

export default function App() {
  const [userState, setUserState] = useState<UserAchievementState>({});
  const [clickCount, setClickCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true); // 增加加载状态

  // 1. 【读取数据】生命周期：App 启动时从本地硬盘读取数据
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedProgress = await AsyncStorage.getItem(STORAGE_KEY);
        const savedClickCount = await AsyncStorage.getItem('@click_count');
        
        if (savedProgress !== null) {
          setUserState(JSON.parse(savedProgress));
        }
        if (savedClickCount !== null) {
          setClickCount(parseInt(savedClickCount, 10));
        }
      } catch (error) {
        console.error('加载本地数据失败:', error);
      } finally {
        setIsLoading(false); // 读取结束，关闭加载动画
      }
    };

    loadSavedData();
  }, []);

  // 2. 【保存数据】提取一个通用的保存方法
  const saveProgressToStorage = async (nextState: UserAchievementState, nextCount: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      await AsyncStorage.setItem('@click_count', nextCount.toString());
    } catch (error) {
      console.error('保存数据到本地失败:', error);
    }
  };

  // 3. 模拟完成任务
  const handleCompleteTask = async () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    let updatedState = { ...userState };

    MOCK_ACHIEVEMENTS.forEach((achievement) => {
      const { nextState, justUnlocked } = updateProgress(achievement, updatedState, 1);
      updatedState = nextState;

      if (justUnlocked) {
        Alert.alert('🎉 获得成就！', `你解锁了【${achievement.icon} ${achievement.title}】\n${achievement.description}`);
      }
    });

    setUserState(updatedState);
    
    // 核心改动：状态更新后，立刻同步保存到手机本地
    await saveProgressToStorage(updatedState, nextCount);
  };

  // 4. 增加一个重置按钮（方便调试）
  const handleReset = async () => {
    setUserState({});
    setClickCount(0);
    await AsyncStorage.removeItem(STORAGE_KEY);
    await AsyncStorage.removeItem('@click_count');
    Alert.alert('提示', '进度已重置');
  };

  // 如果还在读取数据，显示加载圈圈，避免界面闪烁
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 10 }}>正在加载你的成就墙...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>我的成就系统测试 (本地存储版)</Text>
      <Text style={styles.counter}>当前完成次数: {clickCount}</Text>
      
      <Button title="点我完成一次任务" onPress={handleCompleteTask} />
      <View style={{ height: 10 }} />
      <Button title="重置所有数据" color="red" onPress={handleReset} />

      <Text style={styles.sectionTitle}>🏆 成就墙 🏆</Text>
      {MOCK_ACHIEVEMENTS.map((ach) => {
        const progress = userState[ach.id] || { currentValue: 0, isUnlocked: false };
        return (
          <View key={ach.id} style={styles.achCard}>
            <Text style={styles.achIcon}>{ach.icon}</Text>
            <View>
              <Text style={[styles.achTitle, progress.isUnlocked && styles.unlockedText]}>
                {ach.title} {progress.isUnlocked ? '(已解锁)' : '(未解锁)'}
              </Text>
              <Text style={styles.achDesc}>
                进度: {progress.currentValue} / {ach.targetValue}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// 样式部分保持不变...
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 20 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  counter: { fontSize: 18, marginBottom: 20, color: '#666' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 30, marginBottom: 10 },
  achCard: { flexDirection: 'row', width: '100%', padding: 15, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 10, alignItems: 'center' },
  achIcon: { fontSize: 30, marginRight: 15 },
  achTitle: { fontSize: 16, fontWeight: 'bold' },
  unlockedText: { color: 'green' },
  achDesc: { fontSize: 14, color: '#888' },
});