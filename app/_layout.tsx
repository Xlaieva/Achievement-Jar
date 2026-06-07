import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="jar/[id]" options={{ title: '' }} />
          <Stack.Screen name="container-select/[id]" options={{ title: '选择容器' }} />
          <Stack.Screen name="time-gallery/[id]" options={{ title: '时光长廊' }} />
          <Stack.Screen name="companion" options={{ title: '我的伙伴' }} />
          <Stack.Screen name="settings" options={{ title: '设置' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
