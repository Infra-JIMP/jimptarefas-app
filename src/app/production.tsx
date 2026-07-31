import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AccountChip } from '@/components/account-picker';
import { DailyEntrySheet } from '@/components/daily-entry-sheet';
import { Header, Screen, StateView } from '@/components/tarefas-ui';
import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { Atualizacao, ResumoSemanal, tarefasApi, Tarefa } from '@/lib/api';
import { dateKey, formatShortDate } from '@/lib/dates';

const DAY_NAMES = ['SEG', 'TER', 'QUA', 'QUI', 'SEX'];

type WeeklyState = {
  tasks: Tarefa[];
  week: ResumoSemanal | null;
  loading: boolean;
  error: string | null;
};

export default function ProductionScreen() {
  const { width } = useWindowDimensions();
  const today = dateKey();
  const [reference, setReference] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const [entryOpen, setEntryOpen] = useState(false);
  const [state, setState] = useState<WeeklyState>({ tasks: [], week: null, loading: true, error: null });

  const loadWeek = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const [tasks, week] = await Promise.all([tarefasApi.getTarefas(), tarefasApi.getSemana(reference)]);
      const todayInWeek = week.dias.some((day) => day.data === today);
      setSelectedDate((current) => week.dias.some((day) => day.data === current)
        ? current
        : todayInWeek ? today : week.segunda);
      setState({ tasks, week, loading: false, error: null });
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : 'Erro ao carregar a semana.',
      }));
    }
  }, [reference, today]);

  useEffect(() => { void loadWeek(); }, [loadWeek]);

  const selectedDay = state.week?.dias.find((day) => day.data === selectedDate) ?? null;
  const weekEntries = state.week?.dias.reduce((total, day) => total + day.itens.length, 0) ?? 0;
  const contributors = useMemo(() => new Set(
    state.week?.dias.flatMap((day) => day.itens.map((item) => item.autor).filter(Boolean)) ?? [],
  ).size, [state.week]);

  const moveWeek = (amount: number) => {
    const [year, month, day] = reference.split('-').map(Number);
    const next = new Date(year, month - 1, day);
    next.setDate(next.getDate() + amount * 7);
    setReference(dateKey(next));
  };

  return (
    <>
      <Screen>
        <View style={[styles.headerRow, width < 520 && styles.headerRowCompact]}>
          <View style={styles.headerCopy}><Header eyebrow="Produção semanal" title="Produção" subtitle="Registre o trabalho de cada dia, sem perder o contexto da semana." /></View>
          <View style={styles.accountRow}><AccountChip /></View>
        </View>

        <View style={styles.weekHeader}>
          <Pressable accessibilityLabel="Semana anterior" onPress={() => moveWeek(-1)} style={({ pressed }) => [styles.weekArrow, pressed && styles.pressed]}>
            <Text style={styles.weekArrowText}>‹</Text>
          </Pressable>
          <View style={styles.weekTitleWrap}>
            <Text style={styles.weekCaption}>SEMANA</Text>
            <Text style={styles.weekTitle}>{state.week ? `${formatShortDate(state.week.segunda)} – ${formatShortDate(state.week.sexta)}` : 'Carregando...'}</Text>
          </View>
          <Pressable accessibilityLabel="Próxima semana" onPress={() => moveWeek(1)} style={({ pressed }) => [styles.weekArrow, pressed && styles.pressed]}>
            <Text style={styles.weekArrowText}>›</Text>
          </Pressable>
        </View>

        <StateView loading={state.loading} error={state.error} onRetry={loadWeek} />

        {!state.loading && !state.error && state.week ? (
          <>
            <View style={styles.dayStrip}>
              {state.week.dias.map((day, index) => {
                const selected = day.data === selectedDate;
                const isToday = day.data === today;
                const activityCount = day.itens.length + day.concluidas.length + day.adicionadas.length;
                return (
                  <Pressable
                    key={day.data}
                    onPress={() => setSelectedDate(day.data)}
                    style={({ pressed }) => [styles.day, selected && styles.daySelected, pressed && styles.pressed]}>
                    <Text style={[styles.dayName, selected && styles.dayNameSelected]}>{DAY_NAMES[index]}</Text>
                    <Text style={[styles.dayNumber, selected && styles.dayNumberSelected]}>{Number(day.data.slice(8, 10))}</Text>
                    <View style={[styles.dayDot, activityCount > 0 && styles.dayDotActive, isToday && styles.dayDotToday]} />
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.summaryRow}>
              <Summary value={weekEntries} label="registros" color={c.aqua} />
              <Summary value={contributors} label="pessoas" color={c.green} />
              <Summary value={selectedDay?.itens.length ?? 0} label="neste dia" color={c.orange} />
            </View>

            <View style={styles.selectedHeader}>
              <View>
                <Text style={styles.selectedCaption}>{selectedDate === today ? 'HOJE' : 'DIA SELECIONADO'}</Text>
                <Text style={styles.selectedTitle}>{formatSelectedDay(selectedDate)}</Text>
              </View>
              <Pressable onPress={() => setEntryOpen(true)} style={({ pressed }) => [styles.addCompact, pressed && styles.pressed]}>
                <Text style={styles.addCompactPlus}>＋</Text><Text style={styles.addCompactText}>Registrar</Text>
              </Pressable>
            </View>

            <View style={styles.list}>
              {selectedDay?.adicionadas.map((task) => <TaskEvent key={`added-${task.id}`} task={task} type="added" />)}
              {selectedDay?.concluidas.map((task) => <TaskEvent key={`done-${task.id}`} task={task} type="done" />)}
              {selectedDay?.itens.map((entry) => <EntryCard key={entry.id} entry={entry} />)}
              {!selectedDay || (!selectedDay.itens.length && !selectedDay.concluidas.length && !selectedDay.adicionadas.length) ? (
                <View style={styles.empty}>
                  <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>＋</Text></View>
                  <Text style={styles.emptyTitle}>Nenhum registro neste dia</Text>
                  <Text style={styles.emptyText}>Toque em Registrar para adicionar o trabalho realizado.</Text>
                </View>
              ) : null}
            </View>

            <Pressable onPress={() => setEntryOpen(true)} style={({ pressed }) => [styles.primaryAction, pressed && styles.primaryPressed]}>
              <View style={styles.primaryIcon}><Text style={styles.primaryIconText}>＋</Text></View>
              <View style={styles.primaryCopy}>
                <Text style={styles.primaryTitle}>Registrar atividade</Text>
                <Text style={styles.primarySubtitle}>Será lançada em {formatSelectedDay(selectedDate).toLowerCase()}</Text>
              </View>
              <Text style={styles.primaryArrow}>→</Text>
            </Pressable>
          </>
        ) : null}
      </Screen>

      <DailyEntrySheet
        tasks={state.tasks}
        date={selectedDate}
        visible={entryOpen}
        onClose={() => setEntryOpen(false)}
        onSaved={loadWeek}
      />
    </>
  );
}

function formatSelectedDay(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date(year, month - 1, day))
    .replace(/^./, (letter) => letter.toUpperCase());
}

function Summary({ value, label, color }: { value: number; label: string; color: string }) {
  return <View style={styles.summary}><View style={styles.summaryContent}><Text style={[styles.summaryValue, { color }]}>{value}</Text><Text style={styles.summaryLabel}>{label}</Text></View></View>;
}

function EntryCard({ entry }: { entry: Atualizacao }) {
  const maintenance = Boolean(entry.tarefa_id && entry.tarefa_status === 'concluido');
  const extra = !entry.tarefa_id;
  return (
    <View style={[styles.entry, extra && styles.entryExtra, maintenance && styles.entryMaintenance]}>
      <View style={styles.entryTop}>
        <View style={[styles.entryBadge, extra ? styles.badgeExtra : maintenance ? styles.badgeMaintenance : styles.badgeProject]}>
          <Text style={[styles.entryBadgeText, extra ? styles.badgeExtraText : maintenance ? styles.badgeMaintenanceText : styles.badgeProjectText]}>
            {extra ? 'ATIVIDADE EXTRA' : maintenance ? 'MANUTENÇÃO' : entry.prioridade?.toUpperCase() || 'TAREFA'}
          </Text>
        </View>
        {entry.autor ? <View style={styles.author}><Text style={styles.authorInitial}>{entry.autor[0]}</Text></View> : null}
      </View>
      <Text style={styles.entryTitle}>{entry.titulo || entry.titulo_livre || 'Atividade'}</Text>
      {entry.descricao ? <Text style={styles.entryDescription}>{entry.descricao}</Text> : null}
      <Text style={styles.entryMeta}>{entry.autor || 'Equipe'} · registro diário</Text>
    </View>
  );
}

function TaskEvent({ task, type }: { task: Tarefa; type: 'added' | 'done' }) {
  return (
    <View style={styles.taskEvent}>
      <View style={[styles.taskEventIcon, type === 'done' ? styles.taskEventDone : styles.taskEventAdded]}>
        <Text style={styles.taskEventIconText}>{type === 'done' ? '✓' : '+'}</Text>
      </View>
      <View style={styles.taskEventCopy}>
        <Text style={styles.taskEventLabel}>{type === 'done' ? 'TAREFA CONCLUÍDA' : 'TAREFA ADICIONADA'}</Text>
        <Text style={styles.taskEventTitle}>{task.titulo}</Text>
      </View>
      {(task.responsaveis || []).slice(0, 2).map((member) => <View key={member} style={styles.smallAvatar}><Text style={styles.smallAvatarText}>{member[0]}</Text></View>)}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  headerRowCompact: { flexDirection: 'column', alignItems: 'stretch', gap: 4 },
  headerCopy: { flex: 1 },
  accountRow: { alignItems: 'flex-end' },
  weekHeader: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 22, padding: 8, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
  weekArrow: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.055)' },
  weekArrowText: { color: c.text, fontSize: 28, lineHeight: 29, fontWeight: '300' },
  weekTitleWrap: { alignItems: 'center' },
  weekCaption: { color: c.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1.2 },
  weekTitle: { color: c.text, marginTop: 3, fontSize: 14, fontWeight: '800' },
  dayStrip: { flexDirection: 'row', gap: 7 },
  day: { flex: 1, minHeight: 75, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
  daySelected: { backgroundColor: c.aquaSoft, borderColor: c.borderStrong },
  dayName: { color: c.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  dayNameSelected: { color: c.aqua },
  dayNumber: { color: c.text, marginTop: 4, fontSize: 21, lineHeight: 24, fontWeight: '900' },
  dayNumberSelected: { color: c.aqua },
  dayDot: { width: 5, height: 5, marginTop: 5, borderRadius: 99, backgroundColor: 'transparent' },
  dayDotActive: { backgroundColor: c.muted },
  dayDotToday: { backgroundColor: c.orange },
  summaryRow: { flexDirection: 'row', gap: 8 },
  summary: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: 'rgba(14,28,46,0.72)', borderWidth: 1, borderColor: c.border },
  summaryContent: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 5 },
  summaryValue: { fontSize: 20, fontWeight: '900' },
  summaryLabel: { color: c.muted, fontSize: 9, fontWeight: '700' },
  selectedHeader: { marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  selectedCaption: { color: c.orange, fontSize: 8, fontWeight: '900', letterSpacing: 1.1 },
  selectedTitle: { color: c.text, marginTop: 3, fontSize: 18, lineHeight: 23, fontWeight: '800' },
  addCompact: { minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: 14, backgroundColor: c.orange },
  addCompactPlus: { color: c.background, fontSize: 17, fontWeight: '600' },
  addCompactText: { color: c.background, fontSize: 10, fontWeight: '900' },
  list: { gap: 8 },
  entry: { minHeight: 106, borderRadius: 20, padding: 15, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderLeftWidth: 3, borderLeftColor: c.aqua },
  entryExtra: { borderLeftColor: c.orange },
  entryMaintenance: { borderLeftColor: c.blue },
  entryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  entryBadge: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4 },
  badgeProject: { backgroundColor: c.aquaSoft },
  badgeExtra: { backgroundColor: c.orangeSoft },
  badgeMaintenance: { backgroundColor: 'rgba(98,183,255,0.15)' },
  entryBadgeText: { fontSize: 7, fontWeight: '900', letterSpacing: 0.5 },
  badgeProjectText: { color: c.aqua },
  badgeExtraText: { color: c.orange },
  badgeMaintenanceText: { color: c.blue },
  author: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: c.aquaSoft },
  authorInitial: { color: c.aqua, fontSize: 9, fontWeight: '900' },
  entryTitle: { color: c.text, marginTop: 10, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  entryDescription: { color: c.muted, marginTop: 5, fontSize: 11, lineHeight: 16 },
  entryMeta: { color: '#71889D', marginTop: 9, fontSize: 9, fontWeight: '600' },
  taskEvent: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, padding: 11, backgroundColor: 'rgba(14,28,46,0.76)', borderWidth: 1, borderColor: c.border },
  taskEventIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  taskEventDone: { backgroundColor: 'rgba(84,211,154,0.14)' },
  taskEventAdded: { backgroundColor: 'rgba(246,198,91,0.14)' },
  taskEventIconText: { color: c.text, fontSize: 15, fontWeight: '900' },
  taskEventCopy: { flex: 1 },
  taskEventLabel: { color: c.muted, fontSize: 7, fontWeight: '900', letterSpacing: 0.7 },
  taskEventTitle: { color: c.text, marginTop: 3, fontSize: 11, fontWeight: '800' },
  smallAvatar: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: c.aquaSoft },
  smallAvatarText: { color: c.aqua, fontSize: 8, fontWeight: '900' },
  empty: { minHeight: 160, alignItems: 'center', justifyContent: 'center', borderRadius: 22, padding: 22, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
  emptyIcon: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: c.aquaSoft },
  emptyIconText: { color: c.aqua, fontSize: 22 },
  emptyTitle: { color: c.text, marginTop: 12, fontSize: 14, fontWeight: '800' },
  emptyText: { maxWidth: 260, color: c.muted, marginTop: 5, textAlign: 'center', fontSize: 10, lineHeight: 15 },
  primaryAction: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 21, padding: 12, backgroundColor: c.orange },
  primaryPressed: { transform: [{ scale: 0.985 }], opacity: 0.9 },
  primaryIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: 'rgba(3,9,19,0.14)' },
  primaryIconText: { color: c.background, fontSize: 22, fontWeight: '500' },
  primaryCopy: { flex: 1 },
  primaryTitle: { color: c.background, fontSize: 13, fontWeight: '900' },
  primarySubtitle: { color: 'rgba(3,9,19,0.70)', marginTop: 2, fontSize: 9, fontWeight: '700' },
  primaryArrow: { color: c.background, fontSize: 21, fontWeight: '800' },
  pressed: { transform: [{ scale: 0.975 }], opacity: 0.88 },
});
