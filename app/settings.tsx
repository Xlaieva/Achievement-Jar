import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { clearAllData, exportAllData, loadAchievements, loadCompanions, loadGlobalState } from '../src/data/storage';
import { CONTAINER_MAP } from '../src/data/containerConfig';
import { Companion, GlobalState } from '../src/types';

export default function SettingsScreen() {
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [global, setGlobal] = useState<GlobalState | null>(null);
  const [achCount, setAchCount] = useState(0);

  useFocusEffect(useCallback(() => {
    (async () => {
      const [cmps, g, achs] = await Promise.all([loadCompanions(), loadGlobalState(), loadAchievements()]);
      setCompanions(cmps);
      setGlobal(g);
      setAchCount(achs.length);
    })();
  }, []));

  async function handleExport() {
    const data = await exportAllData();
    await Share.share({ message: data, title: '成就罐数据导出' });
  }

  function handleClear() {
    Alert.alert(
      '清空所有数据',
      '这将删除所有成就、纸条、伙伴数据，无法恢复。确定吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '我确定',
          style: 'destructive',
          onPress: () =>
            Alert.alert('最后确认', '真的要清空全部数据吗？', [
              { text: '取消', style: 'cancel' },
              {
                text: '清空',
                style: 'destructive',
                onPress: async () => {
                  await clearAllData();
                  Alert.alert('已清空', '所有数据已重置');
                },
              },
            ]),
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>伙伴管理</Text>
      {companions.map(c => (
        <View key={c.id} style={styles.row}>
          <Text style={styles.emoji}>{c.emoji}</Text>
          <View style={styles.info}>
            <Text style={styles.label}>{c.nickname}</Text>
            <Text style={styles.sub}>好感度 {c.affection}/{c.affectionMax}{c.isComplete ? ' 💕' : ''}</Text>
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>已解锁容器</Text>
      {global?.unlockedContainers.map(type => (
        <View key={type} style={styles.row}>
          <Text style={styles.label}>{CONTAINER_MAP[type].label}</Text>
          <Text style={styles.sub}>{CONTAINER_MAP[type].capacity} 个容量</Text>
        </View>
      ))}

      <View style={styles.divider} />

      <TouchableOpacity style={styles.button} onPress={handleExport}>
        <Text style={styles.buttonText}>📤 导出所有数据</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.danger]} onPress={handleClear}>
        <Text style={[styles.buttonText, styles.dangerText]}>🗑 清空所有数据</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  content: { padding: 20, paddingBottom: 60 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#8B7355', marginTop: 24, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#EDD9BF', gap: 12 },
  emoji: { fontSize: 28 },
  info: { flex: 1 },
  label: { fontSize: 15, fontWeight: 'bold', color: '#4A3728' },
  sub: { fontSize: 13, color: '#8B7355', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#EDD9BF', marginVertical: 24 },
  button: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: '#EDD9BF' },
  buttonText: { fontSize: 16, color: '#4A3728', fontWeight: '600' },
  danger: { borderColor: '#E87C5A' },
  dangerText: { color: '#E87C5A' },
});
