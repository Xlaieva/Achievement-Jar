import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function NewAchievementModal({ visible, onClose, onCreate }: Props) {
  const [name, setName] = useState('');

  function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) { Alert.alert('提示', '请输入成就名称'); return; }
    onCreate(trimmed);
    setName('');
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>新建成就罐子</Text>
          <TextInput
            style={styles.input}
            placeholder="成就名称（最多10字）"
            maxLength={10}
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancel} onPress={() => { setName(''); onClose(); }}><Text style={styles.cancelText}>取消</Text></TouchableOpacity>
            <TouchableOpacity style={styles.confirm} onPress={handleCreate}><Text style={styles.confirmText}>创建</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  box: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#4A3728', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#D4B896', borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12 },
  cancel: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#D4B896', alignItems: 'center' },
  cancelText: { color: '#8B7355', fontSize: 16 },
  confirm: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: '#C8A97E', alignItems: 'center' },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
