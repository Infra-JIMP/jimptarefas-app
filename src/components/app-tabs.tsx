import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { tarefasTheme as c } from '@/constants/tarefas-theme';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={c.surface}
      blurEffect="systemChromeMaterialDark"
      minimizeBehavior="onScrollDown"
      tintColor={c.orange}
      iconColor={{ default: c.muted, selected: c.orange }}
      labelStyle={{ default: { color: c.muted }, selected: { color: c.orange, fontWeight: '700' } }}>
      <NativeTabs.Trigger name="index">
        <Label>Hoje</Label>
        <Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="tasks">
        <Label>Tarefas</Label>
        <Icon sf={{ default: 'checklist', selected: 'checklist' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="production">
        <Label>Produção</Label>
        <Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
