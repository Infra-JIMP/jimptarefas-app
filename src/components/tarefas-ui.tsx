import { ReactNode, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GlassView } from 'expo-glass-effect';

import { CompanyHomeButton } from '@/components/company-home-button';
import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { Tarefa } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';
import { TaskDetailSheet } from '@/components/task-detail-sheet';

export function Screen({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const compactWeb = Platform.OS === 'web' && width < 720;
  const glowRadius = Math.round(Math.max(width < 720 ? width * 1.16 : width * 0.46, 430));
  const glowCenterY = Math.round(Math.min(Math.max(height * 0.15, 105), 190));
  const brandGradient = [
    `radial-gradient(circle ${glowRadius}px at 50% ${glowCenterY}px, rgba(255,122,26,0.34) 0%, rgba(159,65,22,0.18) 34%, rgba(48,25,24,0.08) 55%, transparent 74%)`,
    `radial-gradient(circle ${Math.round(glowRadius * 1.2)}px at 50% ${glowCenterY + 60}px, rgba(62,62,62,0.13) 0%, transparent 68%)`,
  ].join(', ');
  const brandGradientStyle = Platform.OS === 'web'
    ? ({ backgroundImage: brandGradient } as never)
    : { experimental_backgroundImage: brandGradient };

  return <View style={styles.screen}>
    <View pointerEvents="none" style={styles.backdrop}>
      <View style={[styles.brandGradient, brandGradientStyle]} />
      <View style={styles.edgeShade} />
    </View>
    <CompanyHomeButton />
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={[styles.content, width < 520 && styles.contentCompact, compactWeb && styles.contentWithFloatingBar]}>{children}</View>
    </ScrollView>
  </View>;
}

export function Header({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return <View style={styles.header}><Text style={styles.eyebrow}>{eyebrow}</Text><Text style={styles.title}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}</View>;
}

export function GlassPill({ children }: { children: ReactNode }) {
  return <GlassView glassEffectStyle="regular" style={styles.glassPill}>{children}</GlassView>;
}

export function StateView({ loading, error, onRetry }: { loading: boolean; error: string | null; onRetry: () => void }) {
  if (loading) return <View style={styles.state}><ActivityIndicator color={c.orange} /><Text style={styles.stateText}>Atualizando a produção...</Text></View>;
  if (!error) return null;
  const isConfiguration = error.includes('API local');
  return <View style={styles.errorCard}><Text style={styles.errorTitle}>{isConfiguration ? 'Inicie a API do projeto' : 'Não foi possível conectar'}</Text><Text style={styles.errorText}>{isConfiguration ? 'A prévia procura automaticamente o servidor local. Inicie o projeto principal na porta 3000 e tente novamente.' : error}</Text><Pressable onPress={onRetry} style={styles.retry}><Text style={styles.retryText}>Tentar novamente</Text></Pressable></View>;
}

export function TaskCard({ task }: { task: Tarefa }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { width } = useWindowDimensions();
  const compact = width < 520;
  const priorityColor = task.prioridade === 'alta' ? c.red : task.prioridade === 'media' ? c.yellow : c.green;
  const statusLabel = task.status === 'concluido' ? 'Concluída' : task.status === 'andamento' ? 'Em andamento' : 'Pendente';
  return <><Pressable accessibilityRole="button" accessibilityLabel={`Abrir detalhes de ${task.titulo}`} onPress={() => setDetailsOpen(true)} style={({ pressed }) => [styles.task, compact && styles.taskCompact, pressed && styles.taskPressed]}><View style={styles.taskHeader}><View style={styles.taskStatus}><View style={[styles.statusDot, { backgroundColor: task.status === 'concluido' ? c.green : task.status === 'andamento' ? c.blue : c.muted }]} /><Text style={styles.statusText}>{statusLabel}</Text></View><View style={[styles.priorityBadge, { backgroundColor: `${priorityColor}18` }]}><Text style={[styles.priority, { color: priorityColor }]}>{task.prioridade}</Text></View></View><Text style={[styles.taskTitle, compact && styles.taskTitleCompact]} numberOfLines={2}>{task.titulo}</Text>{task.descricao ? <Text style={styles.taskDescription} numberOfLines={compact ? 1 : 2}>{task.descricao}</Text> : null}<View style={styles.taskMeta}><Text style={styles.metaText}>{task.responsaveis.join(' · ') || 'Sem responsável'}</Text><View style={styles.metaDivider} /><Text style={styles.metaText}>{formatShortDate(task.prazo)}</Text><Text style={styles.openHint}>Ver detalhes</Text></View></Pressable><TaskDetailSheet task={task} visible={detailsOpen} onClose={() => setDetailsOpen(false)} /></>;
}

export function TaskGrid({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  return <View style={styles.taskGrid}>{Array.isArray(children) ? children.map((child, index) => <View key={index} style={width >= 820 ? styles.taskGridItem : styles.taskGridItemFull}>{child}</View>) : children}</View>;
}

export function SectionTitle({ children, action }: { children: string; action?: string }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{children}</Text>{action ? <Text style={styles.sectionAction}>{action}</Text> : null}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background, overflow: 'hidden' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', backgroundColor: c.backgroundDeep },
  brandGradient: { ...StyleSheet.absoluteFillObject },
  edgeShade: { ...StyleSheet.absoluteFillObject, experimental_backgroundImage: 'linear-gradient(90deg, rgba(2,6,23,0.30) 0%, transparent 25%, transparent 75%, rgba(2,6,23,0.30) 100%)' },
  scrollContent: { flexGrow: 1 },
  content: { width: '100%', maxWidth: 1120, boxSizing: 'border-box', alignSelf: 'center', paddingHorizontal: 32, paddingTop: 84, paddingBottom: 126, gap: 16 },
  contentCompact: { paddingHorizontal: 16 },
  contentWithFloatingBar: { paddingTop: 82 },
  header: { gap: 3, marginBottom: 6 }, eyebrow: { color: c.orange, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }, title: { color: c.text, fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.8 }, subtitle: { color: c.muted, fontSize: 14, lineHeight: 20 },
  glassPill: { alignSelf: 'flex-start', borderRadius: 18, paddingHorizontal: 13, paddingVertical: 8, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.border },
  state: { minHeight: 160, justifyContent: 'center', alignItems: 'center', gap: 12 }, stateText: { color: c.muted, fontSize: 14 },
  errorCard: { backgroundColor: c.surface, borderWidth: 1, borderColor: 'rgba(255,122,26,0.3)', borderRadius: 22, padding: 18, gap: 10 }, errorTitle: { color: c.text, fontSize: 17, fontWeight: '800' }, errorText: { color: c.muted, lineHeight: 20 }, retry: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: c.orangeSoft }, retryText: { color: c.orange, fontWeight: '800' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }, sectionTitle: { color: c.text, fontSize: 18, fontWeight: '700' }, sectionAction: { color: c.orange, fontSize: 12, fontWeight: '600' },
  taskGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, taskGridItem: { width: '49.2%' }, taskGridItemFull: { width: '100%' },
  task: { minHeight: 164, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 20, padding: 17, gap: 10 }, taskCompact: { minHeight: 0, borderRadius: 18, padding: 15, gap: 9 }, taskPressed: { transform: [{ scale: 0.985 }], backgroundColor: c.surfaceRaised }, taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, taskStatus: { flexDirection: 'row', alignItems: 'center', gap: 7 }, statusDot: { width: 7, height: 7, borderRadius: 99 }, statusText: { color: c.muted, fontSize: 10, fontWeight: '600' }, taskTitle: { color: c.text, fontSize: 16, lineHeight: 21, fontWeight: '700' }, taskTitleCompact: { fontSize: 15, lineHeight: 20 }, taskDescription: { color: c.muted, fontSize: 12, lineHeight: 17 }, taskMeta: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' }, metaDivider: { width: 3, height: 3, borderRadius: 9, backgroundColor: c.muted }, priorityBadge: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4 }, priority: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase' }, metaText: { color: c.muted, fontSize: 11 }, openHint: { marginLeft: 'auto', color: c.orange, fontSize: 10, fontWeight: '600' },
});
