import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { TabList, TabSlot, Tabs, TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';

import { tarefasTheme as c } from '@/constants/tarefas-theme';

export default function AppTabs() {
  const { width } = useWindowDimensions();
  const compact = width < 720;

  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.navigation, compact ? styles.navigationCompact : styles.navigationWide]}>
        <TabTrigger name="home" href="/" asChild><TabButton>Hoje</TabButton></TabTrigger>
        <TabTrigger name="tasks" href="/tasks" asChild><TabButton>Tarefas</TabButton></TabTrigger>
        <TabTrigger name="production" href="/production" asChild><TabButton>Produção</TabButton></TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps & { children: ReactNode }) {
  return <Pressable {...props} style={({ pressed }) => [styles.tab, isFocused && styles.tabActive, pressed && styles.tabPressed]}><Text style={[styles.tabText, isFocused && styles.tabTextActive]}>{children}</Text></Pressable>;
}

const styles = StyleSheet.create({
  slot: { flex: 1, height: '100%', backgroundColor: c.background },
  navigation: { position: 'fixed' as 'absolute', zIndex: 50, flexDirection: 'row', justifyContent: 'center', gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(14,28,46,0.94)', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
  navigationWide: { top: 16, left: '50%', width: 340, marginLeft: -170, padding: 6, borderRadius: 22 },
  navigationCompact: { top: 12, left: 16, right: 16, padding: 5, borderRadius: 20 },
  tab: { flex: 1, minWidth: 0, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 15, alignItems: 'center' },
  tabActive: { backgroundColor: c.orangeSoft }, tabPressed: { transform: [{ scale: 0.97 }] },
  tabText: { color: c.muted, fontSize: 13, fontWeight: '600' }, tabTextActive: { color: c.orange, fontWeight: '700' },
});
