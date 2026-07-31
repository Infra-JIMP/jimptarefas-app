import { GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { MEMBERS, useAccount } from '@/context/account-context';

export function AccountPicker() {
  const { account, closeAccountPicker, pickerOpen, ready, selectAccount } = useAccount();
  const visible = ready && (!account || pickerOpen);

  const close = () => {
    if (account) closeAccountPicker();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <View style={styles.overlay}>
        {account ? <Pressable accessibilityLabel="Fechar troca de conta" onPress={close} style={StyleSheet.absoluteFill} /> : null}
        <GlassView
          glassEffectStyle="regular"
          colorScheme="dark"
          tintColor="rgba(11,31,49,0.92)"
          style={[styles.card, Platform.OS === 'web' && styles.webCard]}>
          <View style={styles.badge}><Text style={styles.badgeText}>CONTA LOCAL</Text></View>
          <Text style={styles.title}>{account ? 'Trocar de conta' : 'Quem está usando?'}</Text>
          <Text style={styles.subtitle}>O nome escolhido será preenchido automaticamente em “Quem fez”. Não é necessário usar senha.</Text>

          <View style={styles.members}>
            {MEMBERS.map((member) => (
              <Pressable
                key={member}
                accessibilityRole="button"
                onPress={() => {
                  void Haptics.selectionAsync();
                  void selectAccount(member);
                }}
                style={({ pressed }) => [styles.member, member === account && styles.memberActive, pressed && styles.pressed]}>
                <View style={[styles.avatar, member === account && styles.avatarActive]}>
                  <Text style={styles.avatarText}>{member[0]}</Text>
                </View>
                <View style={styles.memberCopy}>
                  <Text style={styles.memberName}>{member}</Text>
                  <Text style={styles.memberHint}>{member === account ? 'Conta ativa' : 'Entrar sem senha'}</Text>
                </View>
                <Text style={[styles.arrow, member === account && styles.check]}>{member === account ? '✓' : '›'}</Text>
              </Pressable>
            ))}
          </View>

          {account ? (
            <Pressable onPress={close} style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
          ) : null}
        </GlassView>
      </View>
    </Modal>
  );
}

export function AccountChip() {
  const { account, openAccountPicker } = useAccount();
  if (!account) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Conta atual: ${account}. Toque para trocar.`}
      onPress={openAccountPicker}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      <View style={styles.chipAvatar}><Text style={styles.chipInitial}>{account[0]}</Text></View>
      <View>
        <Text style={styles.chipCaption}>CONTA</Text>
        <Text style={styles.chipName}>{account}</Text>
      </View>
      <Text style={styles.chipChevron}>⌄</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, backgroundColor: 'rgba(1,6,13,0.72)' },
  card: { width: '100%', maxWidth: 460, overflow: 'hidden', borderRadius: 30, padding: 24, backgroundColor: 'rgba(9,25,42,0.95)', borderWidth: 1, borderColor: c.borderStrong },
  webCard: { backdropFilter: 'blur(34px) saturate(150%)', WebkitBackdropFilter: 'blur(34px) saturate(150%)' } as never,
  badge: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: c.aquaSoft },
  badgeText: { color: c.aqua, fontSize: 8, fontWeight: '900', letterSpacing: 1.1 },
  title: { color: c.text, marginTop: 16, fontSize: 27, lineHeight: 33, fontWeight: '900', letterSpacing: -0.7 },
  subtitle: { color: c.muted, marginTop: 7, fontSize: 13, lineHeight: 19 },
  members: { marginTop: 21, gap: 8 },
  member: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.045)', borderWidth: 1, borderColor: c.border },
  memberActive: { backgroundColor: c.aquaSoft, borderColor: c.borderStrong },
  avatar: { width: 41, height: 41, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.08)' },
  avatarActive: { backgroundColor: 'rgba(121,232,255,0.19)' },
  avatarText: { color: c.text, fontSize: 15, fontWeight: '900' },
  memberCopy: { flex: 1 },
  memberName: { color: c.text, fontSize: 14, fontWeight: '800' },
  memberHint: { color: c.muted, marginTop: 2, fontSize: 10, fontWeight: '600' },
  arrow: { color: c.muted, fontSize: 24, fontWeight: '400' },
  check: { color: c.green, fontSize: 16, fontWeight: '900' },
  cancel: { minHeight: 46, marginTop: 13, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  cancelText: { color: c.muted, fontSize: 12, fontWeight: '700' },
  chip: { minHeight: 47, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 9, paddingRight: 12, borderRadius: 17, backgroundColor: 'rgba(16,39,58,0.86)', borderWidth: 1, borderColor: c.borderStrong },
  chipAvatar: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: c.aquaSoft },
  chipInitial: { color: c.aqua, fontSize: 11, fontWeight: '900' },
  chipCaption: { color: '#71889D', fontSize: 7, fontWeight: '900', letterSpacing: 0.8 },
  chipName: { color: c.text, marginTop: 1, fontSize: 11, fontWeight: '800' },
  chipChevron: { color: c.muted, marginLeft: 2, fontSize: 15, fontWeight: '700' },
  pressed: { transform: [{ scale: 0.975 }], opacity: 0.88 },
});
