import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { AchievementRecord, Companion } from '../src/types';
import { addAchievement, loadAchievements, loadCompanions, loadGlobalState, todayString } from '../src/data/storage';
import { CONTAINER_MAP } from '../src/data/containerConfig';
import { JarSvg } from '../src/components/JarSvg';
import { TopNotificationBanner } from '../src/components/TopNotificationBanner';
import { CompanionBar } from '../src/components/CompanionBar';
import { NewAchievementModal } from '../src/components/NewAchievementModal';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const JAR_ITEM_HEIGHT = SCREEN_HEIGHT * 0.7;

export default function MainScreen() {
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerRight: () => (
        <TouchableOpacity onPress={() => router.push('/settings')} style={{ marginRight: 16 }}>
          <Text style={{ fontSize: 20 }}>⚙️</Text>
        </TouchableOpacity>
      ),
      headerTitle: '成就罐',
      headerStyle: { backgroundColor: '#FFF8F0' },
      headerShadowVisible: false,
    });
  }, [navigation]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [achs, cmps, global] = await Promise.all([
        loadAchievements(),
        loadCompanions(),
        loadGlobalState(),
      ]);
      if (!global.isOnboarded) {
        router.replace('/onboarding');
        return;
      }
      setAchievements(achs);
      setCompanions(cmps);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(loadData);

  async function handleCreate(name: string) {
    await addAchievement(name);
    setShowNewModal(false);
    await loadData();
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#C8A97E" />
      </View>
    );
  }

  const today = useMemo(() => todayString(), []);

  const renderJar = useCallback(({ item }: { item: AchievementRecord }) => {
    const config = CONTAINER_MAP[item.containerType];
    const isFull = item.paperBallCount >= config.capacity;
    const doneToday = item.lastRitualDate === today;

    return (
      <TouchableOpacity
        style={[styles.jarItem, { height: JAR_ITEM_HEIGHT }]}
        onPress={() => router.push(`/jar/${item.id}`)}
        activeOpacity={0.85}
      >
        <Text style={styles.achievementName}>{item.name}</Text>
        <Text style={styles.dayCount}>第 {item.totalRituals} 天</Text>
        <JarSvg
          containerType={item.containerType}
          ballCount={item.paperBallCount}
          width={SCREEN_WIDTH}
          height={JAR_ITEM_HEIGHT - 80}
        />
        <View style={styles.statusRow}>
          <Text style={styles.countText}>{item.paperBallCount} / {config.capacity}</Text>
          {isFull && <Text style={styles.fullBadge}>🔔 换罐了！</Text>}
          {doneToday && !isFull && <Text style={styles.doneBadge}>✓ 今日已完成</Text>}
        </View>
      </TouchableOpacity>
    );
  }, [today]);

  return (
    <View style={styles.container}>
      {achievements.length > 0 && <TopNotificationBanner achievements={achievements} />}

      <FlatList
        data={achievements}
        keyExtractor={a => a.id}
        renderItem={renderJar}
        pagingEnabled
        snapToInterval={JAR_ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.center, { height: JAR_ITEM_HEIGHT }]}>
            <Text style={styles.emptyText}>还没有成就罐子{'\n'}点击下方按钮创建第一个吧 🫙</Text>
          </View>
        }
        contentContainerStyle={achievements.length === 0 ? { flex: 1 } : undefined}
      />

      <TouchableOpacity style={styles.newButton} onPress={() => setShowNewModal(true)}>
        <Text style={styles.newButtonText}>+ 新建成就</Text>
      </TouchableOpacity>

      <CompanionBar companions={companions} />

      <NewAchievementModal
        visible={showNewModal}
        onClose={() => setShowNewModal(false)}
        onCreate={handleCreate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  jarItem: { alignItems: 'center', justifyContent: 'flex-start', paddingTop: 16, borderBottomWidth: 1, borderBottomColor: '#EDD9BF' },
  achievementName: { fontSize: 22, fontWeight: 'bold', color: '#4A3728', marginBottom: 4 },
  dayCount: { fontSize: 14, color: '#8B7355', marginBottom: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  countText: { fontSize: 14, color: '#8B7355' },
  fullBadge: { fontSize: 14, color: '#E87C5A', fontWeight: 'bold' },
  doneBadge: { fontSize: 14, color: '#6AAB6A' },
  newButton: { backgroundColor: '#C8A97E', margin: 12, borderRadius: 24, paddingVertical: 12, alignItems: 'center' },
  newButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  emptyText: { fontSize: 16, color: '#8B7355', textAlign: 'center', lineHeight: 26 },
});
