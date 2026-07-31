import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tarefasTheme as c } from '@/constants/tarefas-theme';
import { refreshTarefasData } from '@/hooks/use-tarefas';

export function CompanyHomeButton() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'web' ? 72 : Math.max(insets.top + 7, 14);

  const goHome = () => {
    void Haptics.selectionAsync();
    refreshTarefasData();
    router.navigate('/');
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ir para a página inicial e atualizar"
      onPress={goHome}
      style={({ pressed }) => [styles.button, { top }, pressed && styles.pressed]}>
      <Image source={require('@/assets/images/company-logo.png')} contentFit="contain" style={styles.logo} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 16,
    zIndex: 30,
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: 'rgba(14,28,46,0.76)',
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.28)',
    shadowColor: c.orange,
    shadowOpacity: 0.14,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },
  logo: { width: 27, height: 27 },
  pressed: { transform: [{ scale: 0.94 }], opacity: 0.82 },
});
