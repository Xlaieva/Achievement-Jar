import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, View, StyleSheet } from 'react-native';
import { AchievementRecord } from '../types';

interface Props { achievements: AchievementRecord[]; }

export function TopNotificationBanner({ achievements }: Props) {
  const [msgIndex, setMsgIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const messages = achievements
    .filter(a => a.totalRituals > 0)
    .map(a => `恭喜你成功完成【${a.name}】第${a.totalRituals}天！！！`);

  useEffect(() => {
    if (messages.length === 0) return;
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(slideAnim, { toValue: -30, duration: 250, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 30, duration: 0, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
      setMsgIndex(i => (i + 1) % messages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [messages.length]);

  if (messages.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.confetti}>🎉</Text>
      <Animated.Text style={[styles.message, { transform: [{ translateY: slideAnim }] }]} numberOfLines={1}>
        {messages[msgIndex]}
      </Animated.Text>
      <Text style={styles.confetti}>🎉</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3DC', paddingHorizontal: 12, paddingVertical: 8, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  confetti: { fontSize: 16 },
  message: { flex: 1, textAlign: 'center', fontSize: 13, color: '#7A5C3A', marginHorizontal: 8 },
});
