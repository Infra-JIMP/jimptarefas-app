import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GlassView } from 'expo-glass-effect';

import { AccountChip } from '@/components/account-picker';
import { DailyEntrySheet } from '@/components/daily-entry-sheet';
import { Header, Screen, SectionTitle, StateView, TaskCard, TaskGrid } from '@/components/tarefas-ui';
import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { dateKey, formatDay } from '@/lib/dates';
import { refreshTarefasData, useTarefas } from '@/hooks/use-tarefas';

export default function TodayScreen() {
  const { tarefas, atualizacoes, loading, error, reload } = useTarefas();
  const { width } = useWindowDimensions();
  const [entryOpen, setEntryOpen] = useState(false);
  const active = tarefas.filter((task) => task.status === 'andamento');
  const pending = tarefas.filter((task) => task.status === 'pendente').length;
  const completed = tarefas.filter((task) => task.status === 'concluido').length;
  const completedToday = atualizacoes.filter((item) => item.data === dateKey()).length;

  return (
    <>
      <Screen>
        <View style={[styles.headerRow, width < 520 && styles.headerRowCompact]}>
          <View style={styles.headerCopy}><Header eyebrow={formatDay()} title="Bom trabalho." subtitle="A produção da equipe, sem ruído e com foco no dia." /></View>
          <View style={styles.headerActions}>
            <AccountChip />
            {width >= 620 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setEntryOpen(true)}
                style={({ pressed }) => [styles.registerButton, pressed && styles.registerPressed]}>
                <Text style={styles.registerPlus}>＋</Text>
                <Text style={styles.registerText}>Registrar</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={[styles.overview, width < 700 && styles.overviewCompact]}>
          <GlassView
            glassEffectStyle="regular"
            colorScheme="dark"
            tintColor="rgba(20,54,74,0.70)"
            style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroCaption}>EM ANDAMENTO</Text>
                <Text style={styles.heroNumber}>{active.length}</Text>
              </View>
              <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>AGORA</Text></View>
            </View>
            <Text style={styles.heroLabel}>tarefas acompanhadas agora</Text>
            <View style={styles.heroDivider} />
            <View style={styles.todayRow}>
              <View style={styles.todayIcon}><Text style={styles.todayIconText}>✓</Text></View>
              <View><Text style={styles.todayValue}>{completedToday}</Text><Text style={styles.todayLabel}>registros lançados hoje</Text></View>
            </View>
          </GlassView>

          <View style={styles.quickStats}>
            <QuickStat value={pending} label="Pendentes" tone={c.yellow} />
            <QuickStat value={completed} label="Concluídas" tone={c.green} />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setEntryOpen(true)}
          style={({ pressed }) => [styles.quickEntry, pressed && styles.registerPressed]}>
          <View style={styles.quickEntryIcon}><Text style={styles.quickEntryPlus}>＋</Text></View>
          <View style={styles.quickEntryCopy}>
            <Text style={styles.quickEntryTitle}>Registrar trabalho de hoje</Text>
            <Text style={styles.quickEntrySubtitle}>Poucos campos, menos de um minuto.</Text>
          </View>
          <Text style={styles.quickEntryArrow}>→</Text>
        </Pressable>

        <StateView loading={loading} error={error} onRetry={reload} />
        {!loading && !error ? (
          <>
            <SectionTitle action={`${active.length} ativas`}>Prioridades de agora</SectionTitle>
            {active.length
              ? <TaskGrid>{active.slice(0, 4).map((task) => <TaskCard key={task.id} task={task} />)}</TaskGrid>
              : <Empty text="Nenhuma tarefa em andamento agora." />}
          </>
        ) : null}
      </Screen>

      <DailyEntrySheet
        tasks={tarefas}
        visible={entryOpen}
        onClose={() => setEntryOpen(false)}
        onSaved={refreshTarefasData}
      />
    </>
  );
}

function Empty({ text }: { text: string }) {
  return <Pressable style={styles.empty}><Text style={styles.emptyText}>{text}</Text></Pressable>;
}

function QuickStat({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <GlassView
      glassEffectStyle="regular"
      colorScheme="dark"
      tintColor="rgba(17,39,59,0.72)"
      style={styles.quickStat}>
      <View style={[styles.quickIndicator, { backgroundColor: tone }]} />
      <Text style={styles.quickValue}>{value}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
    </GlassView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 },
  headerRowCompact: { flexDirection: 'column', alignItems: 'stretch', gap: 4 },
  headerCopy: { flex: 1 },
  headerActions: { alignItems: 'flex-end', gap: 8 },
  registerButton: { minHeight: 43, marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 15, borderRadius: 16, backgroundColor: c.orange },
  registerPlus: { color: c.background, fontSize: 18, lineHeight: 20, fontWeight: '500' },
  registerText: { color: c.background, fontSize: 12, fontWeight: '900' },
  registerPressed: { transform: [{ scale: 0.98 }] },
  overview: { minHeight: 224, flexDirection: 'row', gap: 12 },
  overviewCompact: { flexDirection: 'column' },
  hero: { flex: 1.7, minHeight: 224, overflow: 'hidden', borderRadius: 28, borderWidth: 1, borderColor: c.borderStrong, backgroundColor: 'rgba(13,38,57,0.78)', padding: 22, justifyContent: 'center' },
  heroGlow: { position: 'absolute', width: 190, height: 190, borderRadius: 999, right: -72, top: -78, backgroundColor: 'rgba(84,215,246,0.15)' },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  heroCaption: { color: c.aqua, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  heroNumber: { color: c.text, fontSize: 54, lineHeight: 58, fontWeight: '900', letterSpacing: -2.5, marginTop: 2 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: 'rgba(121,232,255,0.09)', borderWidth: 1, borderColor: c.borderStrong },
  liveDot: { width: 6, height: 6, borderRadius: 99, backgroundColor: c.aqua },
  liveText: { color: c.aqua, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  heroLabel: { color: c.text, fontWeight: '800', fontSize: 16 },
  heroDivider: { height: StyleSheet.hairlineWidth, marginVertical: 14, backgroundColor: c.border },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  todayIcon: { width: 32, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(84,211,154,0.13)' },
  todayIconText: { color: c.green, fontSize: 14, fontWeight: '900' },
  todayValue: { color: c.text, fontSize: 14, fontWeight: '900' },
  todayLabel: { color: c.muted, marginTop: 1, fontSize: 10, fontWeight: '600' },
  quickStats: { flex: 1, flexDirection: 'row', gap: 12 },
  quickStat: { flex: 1, minHeight: 106, overflow: 'hidden', borderWidth: 1, borderColor: c.border, borderRadius: 24, padding: 18, justifyContent: 'flex-end', backgroundColor: 'rgba(14,28,46,0.78)' },
  quickIndicator: { position: 'absolute', top: 18, right: 18, width: 9, height: 9, borderRadius: 99 },
  quickValue: { color: c.text, fontSize: 34, fontWeight: '900' },
  quickLabel: { color: c.muted, fontSize: 12, fontWeight: '700', marginTop: 2 },
  quickEntry: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 13, borderRadius: 22, padding: 14, backgroundColor: 'rgba(15,36,54,0.80)', borderWidth: 1, borderColor: c.borderStrong },
  quickEntryIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: c.aquaSoft, borderWidth: 1, borderColor: c.borderStrong },
  quickEntryPlus: { color: c.aqua, fontSize: 23, lineHeight: 25 },
  quickEntryCopy: { flex: 1 },
  quickEntryTitle: { color: c.text, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  quickEntrySubtitle: { color: c.muted, marginTop: 2, fontSize: 10, lineHeight: 15 },
  quickEntryArrow: { color: c.orange, fontSize: 22, fontWeight: '700' },
  empty: { borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 20 },
  emptyText: { color: c.muted, textAlign: 'center' },
});
