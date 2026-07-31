import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type StatusTarefa = 'pendente' | 'andamento' | 'concluido';

export type Tarefa = {
  id: string;
  titulo: string;
  descricao: string | null;
  prioridade: 'baixa' | 'media' | 'alta';
  status: StatusTarefa;
  responsaveis: string[];
  criado_em: string;
  prazo: string | null;
  iniciado_em: string | null;
  concluido_em: string | null;
  link: string | null;
};

export type Atualizacao = {
  id: string;
  tarefa_id: string | null;
  descricao: string;
  criado_em?: string;
  data: string;
  autor: string | null;
  titulo_livre: string | null;
  tipo_livre?: string | null;
  titulo?: string | null;
  prioridade?: Tarefa['prioridade'] | null;
  tarefa_status?: StatusTarefa | null;
};

export type NovaAtualizacao = {
  tarefa_id: string | null;
  titulo_livre: string | null;
  data: string;
  descricao: string;
  autor: string;
};

export type ResumoSemanal = {
  segunda: string;
  sexta: string;
  tarefas: Tarefa[];
  tarefasConcluidas?: Tarefa[];
  dias: { data: string; itens: Atualizacao[]; concluidas: Tarefa[]; adicionadas: Tarefa[] }[];
};

function resolveBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_TAREFAS_API_URL?.replace(/\/$/, '');
  if (configured) return configured;
  if (Platform.OS === 'web') return 'http://127.0.0.1:3000';
  if (!__DEV__) return undefined;

  const expoHost = Constants.expoConfig?.hostUri?.split(':')[0];
  return expoHost ? `http://${expoHost}:3000` : undefined;
}

const baseUrl = resolveBaseUrl();

export class ApiConfigurationError extends Error {
  constructor() {
    super('A API local não foi encontrada.');
  }
}

async function get<T>(path: string): Promise<T> {
  if (!baseUrl) throw new ApiConfigurationError();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${baseUrl}${path}`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Não foi possível carregar os dados (${response.status}).`);
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  if (!baseUrl) throw new ApiConfigurationError();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null) as { error?: string } | null;
    if (!response.ok) {
      throw new Error(payload?.error || `Não foi possível registrar a atividade (${response.status}).`);
    }
    return payload as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const tarefasApi = {
  getTarefas: () => get<Tarefa[]>('/api/tarefas'),
  getSemana: (data: string) => get<ResumoSemanal>(`/api/semanal?semana=${encodeURIComponent(data)}`),
  createAtualizacao: (input: NovaAtualizacao) => post<Atualizacao>('/api/atualizacoes', input),
};
