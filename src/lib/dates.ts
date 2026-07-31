export function dateKey(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export function formatDay(date = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    .format(date)
    .replace(/^./, (letter) => letter.toUpperCase());
}

export function formatLongDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return formatDay(new Date(year, month - 1, day));
}

export function formatShortDate(value: string | null) {
  if (!value) return 'Sem prazo';
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(year, month - 1, day));
}

export function formatReportDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })
    .format(new Date(year, month - 1, day))
    .replace(/^./, (letter) => letter.toUpperCase());
}
