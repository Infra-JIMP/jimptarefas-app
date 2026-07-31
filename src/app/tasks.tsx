import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMemo, useState } from 'react';

import { Header, Screen, StateView, TaskCard, TaskGrid } from '@/components/tarefas-ui';
import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { StatusTarefa } from '@/lib/api';
import { useTarefas } from '@/hooks/use-tarefas';

const filters: { label: string; value: StatusTarefa | 'todas' }[] = [{ label: 'Todas', value: 'todas' }, { label: 'Andamento', value: 'andamento' }, { label: 'Concluídas', value: 'concluido' }];

export default function TasksScreen() {
  const { tarefas, loading, error, reload } = useTarefas();
  const [filter, setFilter] = useState<StatusTarefa | 'todas'>('todas');
  const visible = useMemo(() => filter === 'todas' ? tarefas : tarefas.filter((task) => task.status === filter), [filter, tarefas]);
  return <Screen><Header eyebrow="Painel de tarefas" title="Tarefas" subtitle="Status, responsável e prazo em uma leitura rápida." /><View style={styles.toolbar}><View style={styles.toolbarTitle}><Text style={styles.toolbarLabel}>VISUALIZAÇÃO</Text><Text style={styles.count}>{visible.length} tarefa{visible.length === 1 ? '' : 's'}</Text></View><View style={styles.filters}>{filters.map((item) => <Pressable key={item.value} onPress={() => setFilter(item.value)} style={[styles.filter, filter === item.value && styles.filterActive]}><Text style={[styles.filterText, filter === item.value && styles.filterTextActive]}>{item.label}</Text></Pressable>)}</View></View><StateView loading={loading} error={error} onRetry={reload} />{!loading && !error ? <TaskGrid>{visible.map((task) => <TaskCard key={task.id} task={task} />)}</TaskGrid> : null}</Screen>;
}

const styles = StyleSheet.create({ toolbar: { gap: 10 }, toolbarTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, toolbarLabel: { color: c.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 }, filters: { flexDirection: 'row', gap: 7 }, filter: { flex: 1, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 99, alignItems: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }, filterActive: { backgroundColor: c.orangeSoft, borderColor: 'rgba(255,122,26,0.5)' }, filterText: { color: c.muted, fontWeight: '600', fontSize: 12 }, filterTextActive: { color: c.orange, fontWeight: '700' }, count: { color: c.text, fontSize: 12, fontWeight: '600' } });
