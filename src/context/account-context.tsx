import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export const MEMBERS = ['Eduardo', 'Luiz', 'Wesley'] as const;
export type Member = (typeof MEMBERS)[number];

const STORAGE_KEY = '@tarefas-ti/active-account';

type AccountContextValue = {
  account: Member | null;
  ready: boolean;
  pickerOpen: boolean;
  openAccountPicker: () => void;
  closeAccountPicker: () => void;
  selectAccount: (member: Member) => Promise<void>;
};

const AccountContext = createContext<AccountContextValue | null>(null);

function isMember(value: string | null): value is Member {
  return MEMBERS.some((member) => member === value);
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Member | null>(null);
  const [ready, setReady] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((savedAccount) => {
        if (active && isMember(savedAccount)) setAccount(savedAccount);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  const value = useMemo<AccountContextValue>(() => ({
    account,
    ready,
    pickerOpen,
    openAccountPicker: () => setPickerOpen(true),
    closeAccountPicker: () => setPickerOpen(false),
    selectAccount: async (member) => {
      setAccount(member);
      setPickerOpen(false);
      await AsyncStorage.setItem(STORAGE_KEY, member);
    },
  }), [account, pickerOpen, ready]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error('useAccount deve ser usado dentro de AccountProvider.');
  return context;
}
