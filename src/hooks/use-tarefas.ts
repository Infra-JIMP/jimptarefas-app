import { useCallback, useEffect, useState } from 'react';

import { Atualizacao, tarefasApi, Tarefa } from '@/lib/api';
import { dateKey } from '@/lib/dates';

type DataState = {
  tarefas: Tarefa[];
  atualizacoes: Atualizacao[];
  loading: boolean;
  error: string | null;
};

const refreshListeners = new Set<() => void>();

export function refreshTarefasData() {
  refreshListeners.forEach((listener) => listener());
}

export function useTarefas() {
  const [state, setState] = useState<DataState>({ tarefas: [], atualizacoes: [], loading: true, error: null });

  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const today = dateKey();
      const [tarefas, semana] = await Promise.all([tarefasApi.getTarefas(), tarefasApi.getSemana(today)]);
      const atualizacoes = semana.dias.flatMap((dia) => dia.itens);
      setState({ tarefas, atualizacoes, loading: false, error: null });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: error instanceof Error ? error.message : 'Erro ao carregar dados.' }));
    }
  }, []);

  useEffect(() => {
    const listener = () => { void reload(); };
    refreshListeners.add(listener);
    void reload();
    return () => { refreshListeners.delete(listener); };
  }, [reload]);

  return { ...state, reload };
}
