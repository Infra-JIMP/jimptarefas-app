import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';

import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { useAccount } from '@/context/account-context';
import { tarefasApi, Tarefa } from '@/lib/api';
import { dateKey, formatLongDate } from '@/lib/dates';

type EntryMode = 'task' | 'free';

type Props = {
  tasks: Tarefa[];
  date?: string;
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
};

export function DailyEntrySheet({ tasks, date = dateKey(), visible, onClose, onSaved }: Props) {
  const { height, width } = useWindowDimensions();
  const { account, openAccountPicker } = useAccount();
  const compact = width < 720;
  const [translateY] = useState(() => new Animated.Value(height));
  const [mode, setMode] = useState<EntryMode>('task');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [taskListOpen, setTaskListOpen] = useState(false);
  const [freeTitle, setFreeTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableTasks = useMemo(
    () => tasks.filter((task) => task.status === 'andamento' || task.status === 'concluido'),
    [tasks],
  );
  const activeTasks = availableTasks.filter((task) => task.status === 'andamento');
  const completedTasks = availableTasks.filter((task) => task.status === 'concluido');
  const selectedTask = availableTasks.find((task) => task.id === selectedTaskId);

  const resetForm = useCallback(() => {
    setMode('task');
    setSelectedTaskId('');
    setTaskListOpen(false);
    setFreeTitle('');
    setDescription('');
    setSubmitting(false);
    setError(null);
  }, []);

  const restoreSheet = useCallback(() => {
    Animated.spring(translateY, {
      toValue: 0,
      damping: 19,
      stiffness: 220,
      mass: 0.75,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  const dismissSheet = useCallback(() => {
    if (submitting) return;
    translateY.stopAnimation();
    Animated.timing(translateY, {
      toValue: height + 80,
      duration: 230,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        resetForm();
        onClose();
      }
    });
  }, [height, onClose, resetForm, submitting, translateY]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => (
      !submitting && gesture.dy > 5 && Math.abs(gesture.dy) > Math.abs(gesture.dx)
    ),
    onPanResponderGrant: () => translateY.stopAnimation(),
    onPanResponderMove: (_, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_, gesture) => {
      const shouldDismiss = gesture.dy > Math.min(145, height * 0.18) || gesture.vy > 1.2;
      if (shouldDismiss) dismissSheet();
      else restoreSheet();
    },
    onPanResponderTerminate: restoreSheet,
  }), [dismissSheet, height, restoreSheet, submitting, translateY]);

  useEffect(() => {
    if (!visible) return;
    translateY.setValue(Math.min(460, height * 0.55));
    Animated.spring(translateY, {
      toValue: 0,
      damping: 20,
      stiffness: 205,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [height, translateY, visible]);

  const isValid = mode === 'task'
    ? Boolean(account && selectedTaskId)
    : Boolean(account && freeTitle.trim());

  const submit = async () => {
    if (!account) {
      openAccountPicker();
      return;
    }
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      await tarefasApi.createAtualizacao({
        tarefa_id: mode === 'task' ? selectedTaskId : null,
        titulo_livre: mode === 'free' ? freeTitle.trim() : null,
        data: date,
        descricao: description.trim(),
        autor: account,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSaved();
      dismissSheet();
    } catch (submitError) {
      setSubmitting(false);
      setError(submitError instanceof Error ? submitError.message : 'Não foi possível registrar a atividade.');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={dismissSheet}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View pointerEvents="none" style={styles.backdrop}>
          <View style={[styles.backdropGlow, styles.backdropGlowAqua]} />
          <View style={[styles.backdropGlow, styles.backdropGlowOrange]} />
        </View>
        <Pressable accessibilityLabel="Fechar registro diário" onPress={dismissSheet} style={StyleSheet.absoluteFill} />

        <View pointerEvents="box-none" style={[styles.positioner, compact ? styles.positionerCompact : styles.positionerWide]}>
          <Animated.View
            style={[
              styles.motion,
              compact ? styles.motionCompact : styles.motionWide,
              { transform: [{ translateY }] },
            ]}>
            <GlassView
              glassEffectStyle="regular"
              colorScheme="dark"
              tintColor="rgba(12,35,53,0.84)"
              isInteractive
              style={[
                styles.sheet,
                compact ? styles.sheetCompact : styles.sheetWide,
                Platform.OS === 'web' && styles.webSheet,
              ]}>
              <View {...panResponder.panHandlers} accessibilityLabel="Arrastar para fechar" style={styles.dragZone}>
                <View style={styles.handle} />
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <View style={styles.headingRow}>
                  <View style={styles.iconTile}><Text style={styles.iconText}>＋</Text></View>
                  <View style={styles.headingCopy}>
                    <Text style={styles.title}>Registrar atividade</Text>
                    <Text style={styles.subtitle}>Rápido, objetivo e ligado à produção.</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Fechar"
                    onPress={dismissSheet}
                    style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
                    <Text style={styles.closeText}>×</Text>
                  </Pressable>
                </View>

                <FieldLabel>QUANDO</FieldLabel>
                <View style={styles.readonlyField}>
                  <View style={styles.fieldIcon}><Text style={styles.fieldIconText}>◷</Text></View>
                  <View>
                    <Text style={styles.fieldCaption}>DATA DO REGISTRO</Text>
                    <Text style={styles.fieldValue}>{formatLongDate(date)}</Text>
                  </View>
                </View>

                <FieldLabel>ATIVIDADE</FieldLabel>
                <View style={styles.segment}>
                  <Pressable
                    onPress={() => { setMode('task'); setError(null); }}
                    style={[styles.segmentButton, mode === 'task' && styles.segmentButtonActive]}>
                    <Text style={[styles.segmentText, mode === 'task' && styles.segmentTextActive]}>Projeto</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => { setMode('free'); setTaskListOpen(false); setError(null); }}
                    style={[styles.segmentButton, mode === 'free' && styles.segmentButtonActive]}>
                    <Text style={[styles.segmentText, mode === 'free' && styles.segmentTextActive]}>Avulsa</Text>
                  </Pressable>
                </View>

                {mode === 'task' ? (
                  <>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setTaskListOpen((open) => !open)}
                      style={({ pressed }) => [styles.selectField, pressed && styles.pressed]}>
                      <View style={styles.fieldIcon}><Text style={styles.projectIcon}>≡</Text></View>
                      <View style={styles.selectCopy}>
                        <Text style={styles.fieldCaption}>PROJETO</Text>
                        <Text numberOfLines={1} style={[styles.fieldValue, !selectedTask && styles.placeholder]}>
                          {selectedTask?.titulo || 'Selecione uma tarefa'}
                        </Text>
                      </View>
                      <Text style={styles.chevron}>{taskListOpen ? '⌃' : '⌄'}</Text>
                    </Pressable>
                    {taskListOpen ? (
                      <ScrollView
                        nestedScrollEnabled
                        showsVerticalScrollIndicator={false}
                        style={styles.taskOptions}
                        contentContainerStyle={styles.taskOptionsContent}>
                        {activeTasks.length ? <Text style={styles.taskGroup}>EM ANDAMENTO</Text> : null}
                        {activeTasks.map((task) => (
                          <TaskOption key={task.id} task={task} selected={task.id === selectedTaskId} onSelect={() => {
                            setSelectedTaskId(task.id);
                            setTaskListOpen(false);
                            setError(null);
                          }} />
                        ))}
                        {completedTasks.length ? <Text style={styles.taskGroup}>CONCLUÍDAS · MANUTENÇÃO</Text> : null}
                        {completedTasks.map((task) => (
                          <TaskOption key={task.id} task={task} selected={task.id === selectedTaskId} onSelect={() => {
                            setSelectedTaskId(task.id);
                            setTaskListOpen(false);
                            setError(null);
                          }} />
                        ))}
                        {!availableTasks.length ? <Text style={styles.noTasks}>Nenhuma tarefa disponível.</Text> : null}
                      </ScrollView>
                    ) : null}
                  </>
                ) : (
                  <TextInput
                    value={freeTitle}
                    onChangeText={(value) => { setFreeTitle(value); setError(null); }}
                    placeholder="Nome da atividade"
                    placeholderTextColor={c.muted}
                    maxLength={80}
                    style={styles.singleInput}
                  />
                )}

                <FieldLabel>O QUE FOI FEITO?</FieldLabel>
                <View style={styles.descriptionShell}>
                  <TextInput
                    value={description}
                    onChangeText={(value) => { setDescription(value); setError(null); }}
                    placeholder="Descreva o trabalho realizado (opcional)..."
                    placeholderTextColor={c.muted}
                    multiline
                    maxLength={280}
                    textAlignVertical="top"
                    style={styles.descriptionInput}
                  />
                  <Text style={styles.counter}>{description.length} / 280</Text>
                </View>

                <FieldLabel>QUEM FEZ</FieldLabel>
                <View style={styles.accountField}>
                  <View style={styles.accountAvatar}><Text style={styles.avatarText}>{account?.[0] || '?'}</Text></View>
                  <View style={styles.accountCopy}>
                    <Text style={styles.accountName}>{account || 'Escolha uma conta'}</Text>
                    <Text style={styles.accountHint}>Preenchido pela conta ativa</Text>
                  </View>
                  <Pressable onPress={openAccountPicker} style={({ pressed }) => [styles.changeAccount, pressed && styles.pressed]}>
                    <Text style={styles.changeAccountText}>Trocar</Text>
                  </Pressable>
                </View>

                {error ? <View style={styles.error}><Text style={styles.errorText}>{error}</Text></View> : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !isValid || submitting }}
                  onPress={() => void submit()}
                  style={({ pressed }) => [
                    styles.submit,
                    (!isValid || submitting) && styles.submitDisabled,
                    pressed && isValid && !submitting && styles.submitPressed,
                  ]}>
                  <Text style={styles.submitText}>{submitting ? 'Registrando...' : 'Registrar atividade'}</Text>
                  <Text style={styles.submitArrow}>→</Text>
                </Pressable>
              </ScrollView>
            </GlassView>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>;
}

function TaskOption({ task, selected, onSelect }: { task: Tarefa; selected: boolean; onSelect: () => void }) {
  return (
    <Pressable onPress={onSelect} style={[styles.taskOption, selected && styles.taskOptionActive]}>
      <View style={[styles.taskDot, { backgroundColor: task.status === 'andamento' ? c.aqua : c.yellow }]} />
      <Text numberOfLines={1} style={[styles.taskOptionText, selected && styles.taskOptionTextActive]}>{task.titulo}</Text>
      {task.status === 'concluido' ? <Text style={styles.maintenance}>MANUTENÇÃO</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(1,6,13,0.58)' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  backdropGlow: { position: 'absolute', borderRadius: 999 },
  backdropGlowAqua: { width: 360, height: 360, right: -140, top: 70, backgroundColor: 'rgba(72,211,244,0.16)' },
  backdropGlowOrange: { width: 260, height: 260, left: -145, bottom: 40, backgroundColor: 'rgba(255,122,26,0.10)' },
  positioner: { flex: 1 },
  positionerCompact: { justifyContent: 'flex-end' },
  positionerWide: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  motion: { flexShrink: 1 },
  motionCompact: { width: '100%', maxHeight: '91%' },
  motionWide: { width: '100%', maxWidth: 580, maxHeight: '90%' },
  sheet: { overflow: 'hidden', borderWidth: 1, borderColor: c.borderStrong, backgroundColor: 'rgba(9,25,42,0.93)', shadowColor: '#000', shadowOpacity: 0.52, shadowRadius: 38, shadowOffset: { width: 0, height: 22 } },
  webSheet: { backdropFilter: 'blur(34px) saturate(150%)', WebkitBackdropFilter: 'blur(34px) saturate(150%)' } as never,
  sheetCompact: { borderTopLeftRadius: 32, borderTopRightRadius: 32, borderBottomWidth: 0 },
  sheetWide: { borderRadius: 32 },
  dragZone: { height: 30, alignItems: 'center', cursor: 'grab', userSelect: 'none' } as never,
  handle: { width: 48, height: 5, marginTop: 9, borderRadius: 99, backgroundColor: 'rgba(209,240,249,0.36)' },
  content: { paddingHorizontal: 24, paddingBottom: 34 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 5, marginBottom: 21 },
  iconTile: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: c.aquaSoft, borderWidth: 1, borderColor: c.borderStrong },
  iconText: { color: c.aqua, fontSize: 25, lineHeight: 27, fontWeight: '400' },
  headingCopy: { flex: 1 },
  title: { color: c.text, fontSize: 21, lineHeight: 27, fontWeight: '800', letterSpacing: -0.35 },
  subtitle: { color: c.muted, marginTop: 2, fontSize: 11, lineHeight: 16 },
  close: { width: 37, height: 37, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.07)' },
  closeText: { color: c.text, fontSize: 26, lineHeight: 28, fontWeight: '300' },
  label: { color: '#8FA6BB', marginTop: 14, marginBottom: 8, fontSize: 9, fontWeight: '800', letterSpacing: 1.35 },
  readonlyField: { minHeight: 57, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: c.border },
  fieldIcon: { width: 31, height: 31, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.aquaSoft },
  fieldIconText: { color: c.aqua, fontSize: 17, fontWeight: '700' },
  projectIcon: { color: c.orange, fontSize: 20, lineHeight: 20, fontWeight: '800' },
  fieldCaption: { color: '#8198AD', fontSize: 8, fontWeight: '800', letterSpacing: 0.75 },
  fieldValue: { color: c.text, marginTop: 4, fontSize: 13, lineHeight: 17, fontWeight: '700' },
  segment: { flexDirection: 'row', gap: 5, padding: 4, borderRadius: 17, marginBottom: 9, backgroundColor: 'rgba(1,9,18,0.42)', borderWidth: 1, borderColor: c.border },
  segmentButton: { flex: 1, minHeight: 36, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  segmentButtonActive: { backgroundColor: c.aquaSoft, borderWidth: 1, borderColor: c.borderStrong },
  segmentText: { color: c.muted, fontSize: 12, fontWeight: '700' },
  segmentTextActive: { color: c.aqua },
  selectField: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: c.borderStrong },
  selectCopy: { flex: 1 },
  placeholder: { color: c.muted, fontWeight: '600' },
  chevron: { color: c.muted, fontSize: 19 },
  taskOptions: { maxHeight: 198, marginTop: 8, borderRadius: 18, backgroundColor: 'rgba(3,13,24,0.94)', borderWidth: 1, borderColor: c.border },
  taskOptionsContent: { padding: 6, gap: 3 },
  taskGroup: { color: '#71889D', paddingHorizontal: 12, paddingTop: 9, paddingBottom: 4, fontSize: 8, fontWeight: '900', letterSpacing: 0.9 },
  taskOption: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: 13 },
  taskOptionActive: { backgroundColor: c.aquaSoft },
  taskDot: { width: 7, height: 7, borderRadius: 99 },
  taskOptionText: { flex: 1, color: c.muted, fontSize: 12, fontWeight: '600' },
  taskOptionTextActive: { color: c.text },
  maintenance: { color: c.blue, fontSize: 7, fontWeight: '900', letterSpacing: 0.4 },
  noTasks: { color: c.muted, padding: 12, textAlign: 'center', fontSize: 12 },
  singleInput: { minHeight: 58, borderRadius: 18, paddingHorizontal: 16, color: c.text, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: c.borderStrong, fontSize: 14, fontWeight: '600' },
  descriptionShell: { minHeight: 112, borderRadius: 18, backgroundColor: 'rgba(1,9,18,0.48)', borderWidth: 1, borderColor: c.borderStrong, overflow: 'hidden' },
  descriptionInput: { minHeight: 82, color: c.text, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, fontSize: 14, lineHeight: 20 },
  counter: { color: '#668095', paddingHorizontal: 16, paddingBottom: 10, fontSize: 9, fontWeight: '600' },
  accountField: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 11, borderRadius: 18, backgroundColor: c.aquaSoft, borderWidth: 1, borderColor: c.borderStrong },
  accountAvatar: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(121,232,255,0.17)' },
  accountCopy: { flex: 1 },
  accountName: { color: c.text, fontSize: 13, fontWeight: '800' },
  accountHint: { color: c.muted, marginTop: 2, fontSize: 9, fontWeight: '600' },
  changeAccount: { borderRadius: 12, paddingHorizontal: 11, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.07)' },
  changeAccountText: { color: c.aqua, fontSize: 10, fontWeight: '800' },
  avatarText: { color: c.text, fontSize: 11, fontWeight: '800' },
  error: { marginTop: 12, borderRadius: 14, padding: 11, backgroundColor: 'rgba(255,124,130,0.11)', borderWidth: 1, borderColor: 'rgba(255,124,130,0.25)' },
  errorText: { color: c.red, fontSize: 11, lineHeight: 16, fontWeight: '600' },
  submit: { minHeight: 58, marginTop: 20, borderRadius: 19, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: c.orange },
  submitDisabled: { backgroundColor: 'rgba(255,122,26,0.30)' },
  submitPressed: { transform: [{ scale: 0.985 }] },
  submitText: { color: c.background, fontSize: 14, fontWeight: '900' },
  submitArrow: { position: 'absolute', right: 19, color: c.background, fontSize: 21, fontWeight: '700' },
  pressed: { transform: [{ scale: 0.975 }] },
});
