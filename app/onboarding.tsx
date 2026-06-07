import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { addCompanion, loadGlobalState, saveGlobalState } from '../src/data/storage';

const EMOJI_REGEX = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/u;

function extractFirstEmoji(str: string): string | null {
  const matches = [...str].filter(ch => EMOJI_REGEX.test(ch));
  return matches.length > 0 ? matches[0] : null;
}

export default function OnboardingScreen() {
  const [emojiInput, setEmojiInput] = useState('');
  const [nickname, setNickname] = useState('');
  const [preview, setPreview] = useState('');

  function handleEmojiChange(text: string) {
    setEmojiInput(text);
    const emoji = extractFirstEmoji(text);
    setPreview(emoji ?? '');
  }

  async function handleConfirm() {
    const emoji = extractFirstEmoji(emojiInput);
    if (!emoji) {
      Alert.alert('提示', '请输入一个emoji');
      return;
    }
    const finalNickname = nickname.trim() || emoji;
    await addCompanion(emoji, finalNickname);
    const global = await loadGlobalState();
    await saveGlobalState({ ...global, isOnboarded: true });
    router.replace('/');
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <Text style={styles.title}>欢迎来到成就罐 🫙</Text>
      <Text style={styles.subtitle}>先来一个陪伴你的小伙伴吧</Text>

      {preview ? (
        <Text style={styles.emojiPreview}>{preview}</Text>
      ) : (
        <View style={styles.emojiPlaceholder} />
      )}

      <TextInput
        style={styles.input}
        placeholder="输入一个emoji"
        value={emojiInput}
        onChangeText={handleEmojiChange}
        autoFocus
      />

      <TextInput
        style={styles.input}
        placeholder="给伙伴起个昵称（可选）"
        value={nickname}
        onChangeText={setNickname}
        maxLength={10}
      />

      <TouchableOpacity style={styles.button} onPress={handleConfirm}>
        <Text style={styles.buttonText}>出发！</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0', justifyContent: 'center', alignItems: 'center', padding: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#4A3728', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#8B7355', marginBottom: 32 },
  emojiPreview: { fontSize: 80, marginBottom: 16 },
  emojiPlaceholder: { height: 100, marginBottom: 16 },
  input: { width: '100%', borderWidth: 1, borderColor: '#D4B896', borderRadius: 12, padding: 14, fontSize: 18, marginBottom: 16, backgroundColor: '#fff', textAlign: 'center' },
  button: { backgroundColor: '#C8A97E', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 48 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
