import React, { useCallback, useState } from 'react';
import {
  Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Companion, FoodInventory, FoodType } from '../src/types';
import {
  addCompanion, loadCompanions, loadFoodInventory, saveCompanions,
  saveFoodInventory,
} from '../src/data/storage';
import { FOOD_CONFIGS, ALL_FOOD_TYPES } from '../src/data/foodConfig';

const EMOJI_REGEX = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/u;
function extractFirstEmoji(str: string): string | null {
  const matches = [...str].filter(ch => EMOJI_REGEX.test(ch));
  return matches.length > 0 ? matches[0] : null;
}

export default function CompanionScreen() {
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [inventory, setInventory] = useState<FoodInventory>({ apple: 0, carrot: 0, drumstick: 0, cake: 0, candy: 0 });
  const [showAdopt, setShowAdopt] = useState(false);
  const [emojiInput, setEmojiInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');

  async function loadData() {
    const [cmps, inv] = await Promise.all([loadCompanions(), loadFoodInventory()]);
    setCompanions(cmps);
    setInventory(inv);
  }

  useFocusEffect(useCallback(() => { loadData(); }, []));

  async function handleFeed(companion: Companion, food: FoodType) {
    if (inventory[food] <= 0) { Alert.alert('提示', '没有这个食物了'); return; }

    const gain = FOOD_CONFIGS[food].affectionGain;
    const newAffection = Math.min(companion.affection + gain, companion.affectionMax);
    const isComplete = newAffection >= companion.affectionMax;
    const updated: Companion = { ...companion, affection: newAffection, isComplete };
    const updatedInv = { ...inventory, [food]: inventory[food] - 1 };

    const allCompanions = await loadCompanions();
    await saveCompanions(allCompanions.map(c => c.id === updated.id ? updated : c));
    await saveFoodInventory(updatedInv);
    setInventory(updatedInv);
    setCompanions(prev => prev.map(c => c.id === updated.id ? updated : c));

    if (isComplete) {
      const allNowComplete = companions.every(c => c.id === companion.id ? isComplete : c.isComplete);
      if (allNowComplete) {
        Alert.alert(
          '所有伙伴都很开心！',
          `你的伙伴们想要交新朋友了。要邀请一个新伙伴吗？`,
          [
            { text: '好的！', onPress: () => setShowAdopt(true) },
            { text: '稍后', style: 'cancel' },
          ]
        );
      }
    }
  }

  async function handleAdopt() {
    const emoji = extractFirstEmoji(emojiInput);
    if (!emoji) { Alert.alert('提示', '请输入一个emoji'); return; }
    await addCompanion(emoji, nicknameInput.trim() || emoji);
    setEmojiInput('');
    setNicknameInput('');
    setShowAdopt(false);
    await loadData();
  }

  const feedableCompanions = companions.filter(c => !c.isComplete);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>我的伙伴</Text>

      <View style={styles.companionList}>
        {companions.map(c => (
          <View key={c.id} style={styles.companionCard}>
            <Text style={styles.companionEmoji}>{c.emoji}</Text>
            <Text style={styles.companionName}>{c.nickname}</Text>
            <View style={styles.affectionRow}>
              <View style={styles.affectionTrack}>
                <View style={[styles.affectionFill, { width: `${(c.affection / c.affectionMax) * 100}%` }]} />
              </View>
              <Text style={styles.affectionText}>{c.affection}/{c.affectionMax}</Text>
            </View>
            {c.isComplete && <Text style={styles.completeTag}>💕 心满意足</Text>}
          </View>
        ))}
      </View>

      {feedableCompanions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>食物库存</Text>
          <View style={styles.foodRow}>
            {ALL_FOOD_TYPES.map(food => {
              const count = inventory[food];
              if (count === 0) return null;
              const cfg = FOOD_CONFIGS[food];
              const target = feedableCompanions[0];
              return (
                <TouchableOpacity key={food} style={styles.foodItem} onPress={() => handleFeed(target, food)}>
                  <Text style={styles.foodEmoji}>{cfg.emoji}</Text>
                  <Text style={styles.foodCount}>x{count}</Text>
                  <Text style={styles.foodGain}>+{cfg.affectionGain}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {ALL_FOOD_TYPES.every(f => inventory[f] === 0) && (
            <Text style={styles.emptyFood}>暂时没有食物，继续完成成就仪式来获取吧！</Text>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.adoptButton} onPress={() => setShowAdopt(true)}>
        <Text style={styles.adoptText}>+ 领养新伙伴</Text>
      </TouchableOpacity>

      <Modal visible={showAdopt} transparent animationType="slide" onRequestClose={() => setShowAdopt(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>领养新伙伴</Text>
            <TextInput style={styles.input} placeholder="输入一个emoji" value={emojiInput} onChangeText={setEmojiInput} autoFocus />
            <TextInput style={styles.input} placeholder="起个昵称（可选）" value={nicknameInput} onChangeText={setNicknameInput} maxLength={10} />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdopt(false)}><Text>取消</Text></TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleAdopt}><Text style={{ color: '#fff', fontWeight: 'bold' }}>领养</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  content: { padding: 20, paddingBottom: 60 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#4A3728', textAlign: 'center', marginBottom: 24 },
  companionList: { gap: 16, marginBottom: 28 },
  companionCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#EDD9BF' },
  companionEmoji: { fontSize: 60 },
  companionName: { fontSize: 17, fontWeight: 'bold', color: '#4A3728', marginTop: 8 },
  affectionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, width: '100%' },
  affectionTrack: { flex: 1, height: 8, backgroundColor: '#F0E8D8', borderRadius: 4 },
  affectionFill: { height: '100%', backgroundColor: '#E87C5A', borderRadius: 4 },
  affectionText: { fontSize: 13, color: '#8B7355', minWidth: 50 },
  completeTag: { fontSize: 14, color: '#E87C5A', marginTop: 8 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#4A3728', marginBottom: 12 },
  foodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  foodItem: { backgroundColor: '#fff', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#EDD9BF', minWidth: 72 },
  foodEmoji: { fontSize: 28 },
  foodCount: { fontSize: 14, fontWeight: 'bold', color: '#4A3728' },
  foodGain: { fontSize: 12, color: '#8B7355' },
  emptyFood: { fontSize: 14, color: '#BFA882', textAlign: 'center', padding: 16 },
  adoptButton: { backgroundColor: '#C8A97E', borderRadius: 24, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  adoptText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#4A3728', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#D4B896', borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12, textAlign: 'center' },
  modalRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#D4B896', alignItems: 'center' },
  confirmBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: '#C8A97E', alignItems: 'center' },
});
