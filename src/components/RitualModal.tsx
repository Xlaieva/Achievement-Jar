import React, { useMemo, useRef, useState } from 'react';
import {
  Animated, Dimensions, Easing, Keyboard, KeyboardAvoidingView,
  Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SOUP_QUOTES } from '../data/soupQuotes';

const { width: W, height: H } = Dimensions.get('window');

interface Props {
  visible: boolean;
  achievementName: string;
  dayCount: number;
  recentSoupHistory: number[];
  onThrow: (content: string, isUserWritten: boolean) => void;
  onClose: () => void;
}

function pickSoup(history: number[]): { text: string; index: number } {
  const available = SOUP_QUOTES.map((_, i) => i).filter(i => !history.includes(i));
  const pool = available.length > 0 ? available : SOUP_QUOTES.map((_, i) => i);
  const index = pool[Math.floor(Math.random() * pool.length)];
  return { text: SOUP_QUOTES[index], index };
}

export function RitualModal({ visible, achievementName, dayCount, recentSoupHistory, onThrow, onClose }: Props) {
  const { text: soupText } = useMemo(() => pickSoup(recentSoupHistory), [recentSoupHistory]);
  const [inputText, setInputText] = useState('');
  const [animating, setAnimating] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const borderRadiusAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  async function handleThrow() {
    Keyboard.dismiss();
    setAnimating(true);
    const isUserWritten = inputText.trim().length > 0;
    const content = isUserWritten ? inputText.trim() : soupText;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, { toValue: 0.4, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: false }),
        Animated.timing(rotateAnim, { toValue: 1, duration: 300, useNativeDriver: false }),
        Animated.timing(borderRadiusAnim, { toValue: 1, duration: 300, useNativeDriver: false }),
      ]),
      Animated.parallel([
        Animated.timing(translateY, { toValue: H * 0.3, duration: 400, easing: Easing.in(Easing.quad), useNativeDriver: false }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 350, useNativeDriver: false }),
      ]),
    ]).start(async () => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      scaleAnim.setValue(1);
      rotateAnim.setValue(0);
      borderRadiusAnim.setValue(0);
      translateY.setValue(0);
      opacityAnim.setValue(1);
      setInputText('');
      setAnimating(false);
      onThrow(content, isUserWritten);
    });
  }

  const rotateDeg = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const borderRadius = borderRadiusAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 80] });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.backdrop} />
        <Animated.View
          style={[
            styles.noteCard,
            {
              transform: [
                { scale: scaleAnim },
                { rotate: rotateDeg },
                { translateY },
              ],
              borderRadius,
              opacity: opacityAnim,
            },
          ]}
        >
          <Text style={styles.dateText}>{new Date().toLocaleDateString('zh-CN')}</Text>
          <Text style={styles.streakText}>这是你连续完成【{achievementName}】的第 {dayCount} 天</Text>

          <TextInput
            style={styles.noteInput}
            placeholder={soupText}
            placeholderTextColor="#BFA882"
            multiline
            maxLength={50}
            value={inputText}
            onChangeText={setInputText}
            editable={!animating}
          />
          <Text style={styles.charCount}>{inputText.length} / 50</Text>

          <TouchableOpacity style={[styles.throwButton, animating && styles.disabled]} onPress={handleThrow} disabled={animating}>
            <Text style={styles.throwText}>丢入罐子 🫙</Text>
          </TouchableOpacity>
        </Animated.View>

        {!animating && (
          <TouchableOpacity style={styles.closeArea} onPress={onClose} />
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  closeArea: { ...StyleSheet.absoluteFillObject, zIndex: 1 },
  noteCard: {
    width: W * 0.85,
    backgroundColor: '#FDF6E3',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  dateText: { fontSize: 13, color: '#8B7355', marginBottom: 4 },
  streakText: { fontSize: 13, color: '#8B7355', marginBottom: 16 },
  noteInput: { minHeight: 100, fontSize: 16, color: '#4A3728', lineHeight: 24, borderBottomWidth: 1, borderBottomColor: '#E8D4BA', marginBottom: 8 },
  charCount: { fontSize: 12, color: '#BFA882', textAlign: 'right', marginBottom: 20 },
  throwButton: { backgroundColor: '#C8A97E', borderRadius: 20, paddingVertical: 14, alignItems: 'center' },
  throwText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  disabled: { opacity: 0.5 },
});
