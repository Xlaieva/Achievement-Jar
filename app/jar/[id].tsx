import React, { useCallback, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { AchievementRecord } from '../../src/types';
import {
  addNote, loadAchievements, loadGlobalState,
  saveGlobalState, todayString, updateAchievement,
  loadFoodInventory, saveFoodInventory,
} from '../../src/data/storage';
import { CONTAINER_MAP } from '../../src/data/containerConfig';
import { JarSvg } from '../../src/components/JarSvg';
import { RitualModal } from '../../src/components/RitualModal';
import { isMilestone } from '../../src/data/milestones';
import { randomFood, FOOD_CONFIGS } from '../../src/data/foodConfig';

const { width: W, height: H } = Dimensions.get('window');

export default function JarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [achievement, setAchievement] = useState<AchievementRecord | null>(null);
  const [globalState, setGlobalState] = useState<any>(null);
  const [showRitual, setShowRitual] = useState(false);
  const [foodToast, setFoodToast] = useState<string | null>(null);

  async function loadData() {
    const [achs, global] = await Promise.all([loadAchievements(), loadGlobalState()]);
    const ach = achs.find(a => a.id === id) ?? null;
    setAchievement(ach);
    setGlobalState(global);
  }

  useFocusEffect(useCallback(() => { loadData(); }, [id]));

  async function handleThrow(content: string, isUserWritten: boolean) {
    if (!achievement || !globalState) return;

    const today = todayString();
    const config = CONTAINER_MAP[achievement.containerType];

    const updatedAch: AchievementRecord = {
      ...achievement,
      paperBallCount: achievement.paperBallCount + 1,
      lastRitualDate: today,
      totalRituals: achievement.totalRituals + 1,
      streakDays: achievement.streakDays + 1,
    };

    await addNote(achievement.id, content, isUserWritten, achievement.currentBatchIndex);
    await updateAchievement(updatedAch);

    const updatedGlobal = {
      ...globalState,
      containerTotalBalls: {
        ...globalState.containerTotalBalls,
        [achievement.containerType]: (globalState.containerTotalBalls[achievement.containerType] ?? 0) + 1,
      },
    };

    const allContainers = ['wood', 'stone', 'copper', 'iron', 'crystal', 'glass', 'stardust'] as const;
    for (const containerType of allContainers) {
      if (!updatedGlobal.unlockedContainers.includes(containerType)) {
        const configForType = CONTAINER_MAP[containerType];
        if (configForType.unlockRequirement) {
          const { fromContainer, count } = configForType.unlockRequirement;
          if (updatedGlobal.containerTotalBalls[fromContainer] >= count) {
            updatedGlobal.unlockedContainers = [...updatedGlobal.unlockedContainers, containerType];
          }
        }
      }
    }

    updatedGlobal.recentSoupHistory = [
      ...updatedGlobal.recentSoupHistory.slice(-29),
    ];

    await saveGlobalState(updatedGlobal);

    if (isMilestone(updatedAch.totalRituals)) {
      const food = randomFood();
      const inv = await loadFoodInventory();
      inv[food] = (inv[food] ?? 0) + 1;
      await saveFoodInventory(inv);
      setFoodToast(`获得食物 ${FOOD_CONFIGS[food].emoji} ${FOOD_CONFIGS[food].label}！`);
      setTimeout(() => setFoodToast(null), 1500);
    }

    setShowRitual(false);
    await loadData();

    if (updatedAch.paperBallCount >= config.capacity) {
      Alert.alert('罐子满了！', `【${config.label}】已满，需要换一个新容器才能继续哦`, [
        { text: '去换罐', onPress: () => router.push(`/container-select/${id}`) },
        { text: '稍后', style: 'cancel' },
      ]);
    }
  }

  if (!achievement) return null;

  const config = CONTAINER_MAP[achievement.containerType];
  const today = todayString();
  const doneToday = achievement.lastRitualDate === today;
  const isFull = achievement.paperBallCount >= config.capacity;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.name}>{achievement.name}</Text>
        <Text style={styles.sub}>第 {achievement.totalRituals} 天 · {config.label}</Text>

        <JarSvg
          containerType={achievement.containerType}
          ballCount={achievement.paperBallCount}
          width={W}
          height={H * 0.55}
        />

        <Text style={styles.countText}>{achievement.paperBallCount} / {config.capacity} 个纸球</Text>

        {isFull ? (
          <TouchableOpacity style={styles.upgradeButton} onPress={() => router.push(`/container-select/${id}`)}>
            <Text style={styles.upgradeText}>🔔 换一个新罐子</Text>
          </TouchableOpacity>
        ) : doneToday ? (
          <View style={styles.doneButton}>
            <Text style={styles.doneText}>今天已经丢过一张纸条啦，明天再来吧</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.ritualButton} onPress={() => setShowRitual(true)}>
            <Text style={styles.ritualText}>完成今日【{achievement.name}】</Text>
          </TouchableOpacity>
        )}

        {achievement.currentBatchIndex > 0 && (
          <TouchableOpacity style={styles.galleryButton} onPress={() => router.push(`/time-gallery/${id}`)}>
            <Text style={styles.galleryText}>回顾旧纸条 →</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {foodToast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{foodToast}</Text>
        </View>
      )}

      {globalState && (
        <RitualModal
          visible={showRitual}
          achievementName={achievement.name}
          dayCount={achievement.totalRituals + 1}
          recentSoupHistory={globalState.recentSoupHistory}
          onThrow={handleThrow}
          onClose={() => setShowRitual(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  scroll: { alignItems: 'center', paddingBottom: 32 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#4A3728', marginTop: 16 },
  sub: { fontSize: 14, color: '#8B7355', marginBottom: 8 },
  countText: { fontSize: 14, color: '#8B7355', marginTop: 4, marginBottom: 20 },
  ritualButton: { backgroundColor: '#C8A97E', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 32, marginHorizontal: 24, alignSelf: 'stretch', alignItems: 'center' },
  ritualText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  doneButton: { backgroundColor: '#F0E8D8', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 32, marginHorizontal: 24, alignSelf: 'stretch', alignItems: 'center' },
  doneText: { color: '#8B7355', fontSize: 14 },
  upgradeButton: { backgroundColor: '#E87C5A', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 32, marginHorizontal: 24, alignSelf: 'stretch', alignItems: 'center' },
  upgradeText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  galleryButton: { marginTop: 16, paddingVertical: 10 },
  galleryText: { color: '#C8A97E', fontSize: 15 },
  toast: { position: 'absolute', bottom: 40, left: 40, right: 40, backgroundColor: '#4A3728', borderRadius: 20, padding: 14, alignItems: 'center' },
  toastText: { color: '#fff', fontSize: 15 },
});
