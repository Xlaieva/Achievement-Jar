import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { CONTAINER_CONFIGS } from '../../src/data/containerConfig';
import { loadAchievements, loadGlobalState, updateAchievement } from '../../src/data/storage';
import { AchievementRecord } from '../../src/types';
import { JarSvg } from '../../src/components/JarSvg';

export default function ContainerSelectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [achievement, setAchievement] = useState<AchievementRecord | null>(null);
  const [unlockedContainers, setUnlockedContainers] = useState<string[]>(['wood']);

  useFocusEffect(useCallback(() => {
    (async () => {
      const [achs, global] = await Promise.all([loadAchievements(), loadGlobalState()]);
      setAchievement(achs.find(a => a.id === id) ?? null);
      setUnlockedContainers(global.unlockedContainers);
    })();
  }, [id]));

  async function handleSelect(containerType: string) {
    if (!achievement) return;
    if (containerType === achievement.containerType) {
      Alert.alert('提示', '这已经是当前使用的容器了');
      return;
    }

    const isFirstUpgrade = achievement.currentBatchIndex === 0;
    const updated: AchievementRecord = {
      ...achievement,
      containerType: containerType as any,
      paperBallCount: 0,
      currentBatchIndex: achievement.currentBatchIndex + 1,
    };

    await updateAchievement(updated);

    if (isFirstUpgrade) {
      Alert.alert('时光长廊解锁！', '换罐成功，时光长廊功能已解锁，可以回顾你的历史纸条了！');
    }
    router.back();
  }

  if (!achievement) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>为【{achievement.name}】选择新容器</Text>

      <FlatList
        data={CONTAINER_CONFIGS}
        keyExtractor={c => c.type}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => {
          const isUnlocked = unlockedContainers.includes(item.type);
          const isCurrent = item.type === achievement.containerType;
          return (
            <TouchableOpacity
              style={[styles.card, !isUnlocked && styles.locked, isCurrent && styles.current]}
              onPress={() => isUnlocked && !isCurrent && handleSelect(item.type)}
              activeOpacity={isUnlocked ? 0.7 : 1}
            >
              <JarSvg containerType={item.type} ballCount={0} width={120} height={120} />
              <Text style={[styles.label, !isUnlocked && styles.lockedText]}>{item.label}</Text>
              <Text style={styles.capacity}>{item.capacity} 个</Text>
              {!isUnlocked && <Text style={styles.lockIcon}>🔒</Text>}
              {isCurrent && <Text style={styles.currentBadge}>当前</Text>}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#4A3728', padding: 20, textAlign: 'center' },
  grid: { paddingHorizontal: 16, paddingBottom: 32 },
  card: { flex: 1, margin: 8, backgroundColor: '#fff', borderRadius: 16, alignItems: 'center', padding: 12, borderWidth: 1, borderColor: '#EDD9BF' },
  locked: { opacity: 0.5 },
  current: { borderColor: '#C8A97E', borderWidth: 2 },
  label: { fontSize: 15, fontWeight: 'bold', color: '#4A3728', marginTop: 6 },
  lockedText: { color: '#aaa' },
  capacity: { fontSize: 13, color: '#8B7355' },
  lockIcon: { fontSize: 20, marginTop: 4 },
  currentBadge: { fontSize: 12, color: '#C8A97E', fontWeight: 'bold', marginTop: 4 },
});
