import { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, Linking, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GlassView } from 'expo-glass-effect';

import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { Tarefa } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';

type Props = {
  task: Tarefa;
  visible: boolean;
  onClose: () => void;
};

export function TaskDetailSheet({ task, visible, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const compact = width < 720;
  const [translateY] = useState(() => new Animated.Value(0));
  const status = task.status === 'concluido' ? 'Concluída' : task.status === 'andamento' ? 'Em andamento' : 'Pendente';
  const statusColor = task.status === 'concluido' ? c.green : task.status === 'andamento' ? c.blue : c.muted;
  const priorityColor = task.prioridade === 'alta' ? c.red : task.prioridade === 'media' ? c.yellow : c.green;

  const restoreSheet = useCallback(() => {
    Animated.spring(translateY, { toValue: 0, damping: 18, stiffness: 210, mass: 0.72, useNativeDriver: true }).start();
  }, [translateY]);

  const dismissSheet = useCallback(() => {
    translateY.stopAnimation();
    Animated.timing(translateY, { toValue: height + 100, duration: 240, useNativeDriver: true }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [height, onClose, translateY]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 5 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderGrant: () => translateY.stopAnimation(),
    onPanResponderMove: (_, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_, gesture) => {
      const passedDistance = gesture.dy > Math.min(150, height * 0.18);
      if (passedDistance) dismissSheet();
      else restoreSheet();
    },
    onPanResponderTerminate: restoreSheet,
  }), [dismissSheet, height, restoreSheet, translateY]);

  useEffect(() => {
    if (visible) {
      translateY.stopAnimation();
      translateY.setValue(0);
    }
  }, [translateY, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismissSheet} statusBarTranslucent>
      <View style={detailStyles.overlay}>
        <GlassView
          pointerEvents="none"
          glassEffectStyle="clear"
          colorScheme="dark"
          tintColor="rgba(7,17,31,0.42)"
          style={[StyleSheet.absoluteFill, detailStyles.backdropGlass, Platform.OS === 'web' && detailStyles.webBlur]}
        />
        <Pressable accessibilityLabel="Fechar detalhes" onPress={dismissSheet} style={StyleSheet.absoluteFill} />

        <View pointerEvents="box-none" style={[detailStyles.positioner, compact ? detailStyles.positionerCompact : detailStyles.positionerWide]}>
          <Animated.View {...panResponder.panHandlers} style={[detailStyles.sheetMotion, compact ? detailStyles.sheetMotionCompact : detailStyles.sheetMotionWide, { transform: [{ translateY }] }]}>
            <GlassView
              glassEffectStyle="regular"
              colorScheme="dark"
              tintColor="rgba(17,34,54,0.88)"
              isInteractive
              style={[detailStyles.sheet, compact ? detailStyles.sheetCompact : detailStyles.sheetWide, Platform.OS === 'web' && detailStyles.webSheet]}>
              <View accessibilityLabel="Arrastar para fechar" style={detailStyles.dragZone}><View style={detailStyles.handle} /></View>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={detailStyles.sheetContent}>
              <View style={detailStyles.topRow}>
                <View style={detailStyles.statePill}><View style={[detailStyles.stateDot, { backgroundColor: statusColor }]} /><Text style={detailStyles.stateText}>{status}</Text></View>
                <Pressable accessibilityRole="button" onPress={dismissSheet} style={({ pressed }) => [detailStyles.closeButton, pressed && detailStyles.pressed]}><Text style={detailStyles.closeText}>×</Text></Pressable>
              </View>

              <Text style={detailStyles.kicker}>DETALHES DO PROJETO</Text>
              <Text style={detailStyles.title}>{task.titulo}</Text>
              <View style={[detailStyles.priorityPill, { backgroundColor: `${priorityColor}18` }]}><Text style={[detailStyles.priorityText, { color: priorityColor }]}>Prioridade {task.prioridade}</Text></View>

              <View style={detailStyles.divider} />
              <Text style={detailStyles.sectionLabel}>SOBRE</Text>
              <Text style={detailStyles.description}>{task.descricao?.trim() || 'Este projeto ainda não possui uma descrição detalhada.'}</Text>

              <View style={detailStyles.infoGrid}>
                <Info label="Responsáveis" value={task.responsaveis.join(' · ') || 'Sem responsável'} />
                <Info label="Prazo" value={formatShortDate(task.prazo)} />
                <Info label="Início" value={formatShortDate(task.iniciado_em)} />
                <Info label="Conclusão" value={formatShortDate(task.concluido_em)} />
              </View>

              {task.link ? <Pressable onPress={() => void Linking.openURL(task.link!)} style={({ pressed }) => [detailStyles.linkButton, pressed && detailStyles.pressed]}><Text style={detailStyles.linkText}>Abrir referência do projeto</Text><Text style={detailStyles.linkArrow}>↗</Text></Pressable> : null}
              </ScrollView>
            </GlassView>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <View style={detailStyles.info}><Text style={detailStyles.infoLabel}>{label}</Text><Text style={detailStyles.infoValue}>{value}</Text></View>;
}

const detailStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(2,7,14,0.38)' },
  backdropGlass: { backgroundColor: 'rgba(3,10,20,0.42)' },
  webBlur: { backdropFilter: 'blur(22px) saturate(145%)', WebkitBackdropFilter: 'blur(22px) saturate(145%)' } as never,
  positioner: { flex: 1, padding: 18 },
  positionerWide: { alignItems: 'center', justifyContent: 'center' },
  positionerCompact: { padding: 0, justifyContent: 'flex-end' },
  sheetMotion: { flexShrink: 1 },
  sheetMotionWide: { width: '100%', maxWidth: 620, maxHeight: '84%' },
  sheetMotionCompact: { width: '100%', maxHeight: '88%' },
  sheet: { overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', backgroundColor: 'rgba(14,28,46,0.82)', shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 40, shadowOffset: { width: 0, height: 22 } },
  webSheet: { backdropFilter: 'blur(34px) saturate(160%)', WebkitBackdropFilter: 'blur(34px) saturate(160%)' } as never,
  sheetWide: { width: '100%', maxHeight: '100%', borderRadius: 30 },
  sheetCompact: { width: '100%', maxHeight: '100%', borderTopLeftRadius: 30, borderTopRightRadius: 30, borderBottomWidth: 0 },
  dragZone: { height: 31, alignItems: 'center', justifyContent: 'flex-start', cursor: 'grab', userSelect: 'none' } as never,
  handle: { width: 42, height: 5, borderRadius: 99, marginTop: 9, backgroundColor: 'rgba(255,255,255,0.28)' },
  sheetContent: { paddingHorizontal: 24, paddingBottom: 34 },
  topRow: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statePill: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: 'rgba(255,255,255,0.07)' },
  stateDot: { width: 7, height: 7, borderRadius: 99 }, stateText: { color: c.text, fontSize: 11, fontWeight: '600' },
  closeButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' }, closeText: { color: c.text, fontSize: 27, lineHeight: 29, fontWeight: '300' }, pressed: { transform: [{ scale: 0.96 }] },
  kicker: { color: c.orange, marginTop: 22, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: c.text, marginTop: 7, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.7 },
  priorityPill: { alignSelf: 'flex-start', marginTop: 13, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 }, priorityText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 22, backgroundColor: 'rgba(255,255,255,0.12)' },
  sectionLabel: { color: c.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  description: { color: c.text, marginTop: 9, fontSize: 15, lineHeight: 23, fontWeight: '400' },
  infoGrid: { marginTop: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  info: { width: '48%', minHeight: 72, borderRadius: 17, padding: 13, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.08)' },
  infoLabel: { color: c.muted, fontSize: 10, fontWeight: '600' }, infoValue: { color: c.text, marginTop: 6, fontSize: 13, lineHeight: 18, fontWeight: '600' },
  linkButton: { marginTop: 18, minHeight: 48, paddingHorizontal: 16, borderRadius: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: c.orange }, linkText: { color: c.background, fontSize: 13, fontWeight: '700' }, linkArrow: { color: c.background, fontSize: 18, fontWeight: '700' },
});
