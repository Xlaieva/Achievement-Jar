import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Companion } from '../types';
import { router } from 'expo-router';

interface Props { companions: Companion[]; }

export function CompanionBar({ companions }: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={() => router.push('/companion')}>
        <Text style={styles.headerText}>我的伙伴 →</Text>
      </TouchableOpacity>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {companions.map(c => (
          <View key={c.id} style={styles.companionItem}>
            <Text style={styles.emoji}>{c.emoji}</Text>
            {!c.isComplete && (
              <View style={styles.affectionBar}>
                <View style={[styles.affectionFill, { width: (c.affection / c.affectionMax) * 36 }]} />
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFF8F0', borderTopWidth: 1, borderTopColor: '#EDD9BF', paddingBottom: 10, paddingHorizontal: 16 },
  header: { paddingVertical: 6 },
  headerText: { fontSize: 12, color: '#C8A97E', textAlign: 'right' },
  scroll: { alignItems: 'center', gap: 12 },
  companionItem: { alignItems: 'center', width: 44 },
  emoji: { fontSize: 28 },
  affectionBar: { width: 36, height: 4, backgroundColor: '#E8D4BA', borderRadius: 2, marginTop: 3 },
  affectionFill: { height: '100%', backgroundColor: '#E87C5A', borderRadius: 2 },
});
