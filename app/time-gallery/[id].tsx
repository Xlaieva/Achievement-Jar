import React, { useCallback, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { getNotesForAchievement, loadAchievements } from '../../src/data/storage';
import { AchievementRecord, PaperNote } from '../../src/types';

interface BatchGroup { batchIndex: number; notes: PaperNote[]; }

export default function TimeGalleryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [achievement, setAchievement] = useState<AchievementRecord | null>(null);
  const [batches, setBatches] = useState<BatchGroup[]>([]);
  const [selectedNote, setSelectedNote] = useState<PaperNote | null>(null);

  useFocusEffect(useCallback(() => {
    (async () => {
      const [achs, notes] = await Promise.all([loadAchievements(), getNotesForAchievement(id)]);
      setAchievement(achs.find(a => a.id === id) ?? null);

      const grouped: Record<number, PaperNote[]> = {};
      notes.forEach(n => {
        if (!grouped[n.batchIndex]) grouped[n.batchIndex] = [];
        grouped[n.batchIndex].push(n);
      });
      setBatches(Object.entries(grouped).map(([k, v]) => ({ batchIndex: Number(k), notes: v })));
    })();
  }, [id]));

  if (!achievement) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{achievement.name} 的时光长廊</Text>

      {batches.map(batch => (
        <View key={batch.batchIndex} style={styles.batchSection}>
          <Text style={styles.batchTitle}>第 {batch.batchIndex + 1} 罐</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.noteRow}>
            {batch.notes.map(note => (
              <TouchableOpacity key={note.id} style={styles.noteCard} onPress={() => setSelectedNote(note)}>
                <Text style={styles.noteDate}>{note.date}</Text>
                <Text style={styles.notePreview} numberOfLines={3}>{note.content}</Text>
                <Text style={styles.noteType}>{note.isUserWritten ? '自己写的' : '鸡汤'}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ))}

      <Modal visible={!!selectedNote} transparent animationType="fade" onRequestClose={() => setSelectedNote(null)}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setSelectedNote(null)} activeOpacity={1}>
          {selectedNote && (
            <View style={styles.modalCard}>
              <Text style={styles.modalDate}>{selectedNote.date}</Text>
              <Text style={styles.modalContent} selectable>{selectedNote.content}</Text>
              <Text style={styles.modalType}>{selectedNote.isUserWritten ? '✍️ 你自己写的' : '💌 鸡汤'}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  content: { padding: 20, paddingBottom: 60 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#4A3728', marginBottom: 24, textAlign: 'center' },
  batchSection: { marginBottom: 28 },
  batchTitle: { fontSize: 16, fontWeight: 'bold', color: '#8B7355', marginBottom: 12 },
  noteRow: { gap: 12, paddingBottom: 8 },
  noteCard: { width: 140, backgroundColor: '#FDF6E3', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#EDD9BF' },
  noteDate: { fontSize: 11, color: '#BFA882', marginBottom: 6 },
  notePreview: { fontSize: 13, color: '#4A3728', lineHeight: 18, minHeight: 54 },
  noteType: { fontSize: 11, color: '#BFA882', marginTop: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  modalCard: { backgroundColor: '#FDF6E3', borderRadius: 20, padding: 24, width: '100%' },
  modalDate: { fontSize: 13, color: '#8B7355', marginBottom: 12 },
  modalContent: { fontSize: 17, color: '#4A3728', lineHeight: 26, marginBottom: 16 },
  modalType: { fontSize: 13, color: '#BFA882' },
});
