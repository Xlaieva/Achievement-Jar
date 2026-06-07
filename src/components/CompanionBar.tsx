import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Companion } from '../types';
import { router } from 'expo-router';

interface Props { companions: Companion[]; }

export function CompanionBar({ companions }: Props) {
  return (
    <TouchableOpacity style={styles.container} onPress={() => router.push('/companion')}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {companions.map(c => (
          <View key={c.id} style={styles.companionItem}>
            <Text style={styles.emoji}>{c.emoji}</Text>
            {!c.isComplete && (
              <View style={styles.affectionBar}>
                <View style={[styles.affectionFill, { width: `${(c.affection / c.affectionMax) * 100}%` }]} />
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFF8F0', borderTopWidth: 1, borderTopColor: '#EDD9BF', paddingVertical: 10, paddingHorizontal: 16 },
  scroll: { alignItems: 'center', gap: 12 },
  companionItem: { alignItems: 'center', width: 44 },
  emoji: { fontSize: 28 },
  affectionBar: { width: 36, height: 4, backgroundColor: '#E8D4BA', borderRadius: 2, marginTop: 3 },
  affectionFill: { height: '100%', backgroundColor: '#E87C5A', borderRadius: 2 },
});
