import type { Trabalho, TrabalhoItem } from "../api/trabalhos";

export interface EventoAgenda {
  titulo: string;
  /** Data/hora local no formato 'YYYY-MM-DDTHH:mm[:ss]'. */
  inicio: string;
  duracaoMin?: number;
  localizacao?: string;
  detalhes?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Formata componentes como YYYYMMDDTHHmmss (hora local flutuante, sem 'Z'). */
function formatar(ms: number): string {
  const d = new Date(ms);
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`
  );
}

/**
 * Link pré-preenchido do Google Calendar. O cálculo do fim usa só UTC sobre os
 * componentes da string, por isso não depende do fuso do browser.
 */
export function googleCalendarUrl({
  titulo,
  inicio,
  duracaoMin = 60,
  localizacao,
  detalhes,
}: EventoAgenda): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(inicio);
  if (!m) throw new Error(`Data de início inválida: ${inicio}`);
  const [y, mo, d, h, mi, s] = m.slice(1).map((x) => (x === undefined ? 0 : Number(x)));
  const ini = Date.UTC(y, mo - 1, d, h, mi, s);
  const fim = ini + duracaoMin * 60_000;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: titulo,
    dates: `${formatar(ini)}/${formatar(fim)}`,
    ctz: "Europe/Lisbon",
  });
  if (localizacao) params.set("location", localizacao);
  if (detalhes) params.set("details", detalhes);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** 'YYYY-MM-DDTHH:mm:ss' -> 'DD/MM/YYYY HH:mm' (sem usar o fuso do browser). */
export function formatarMarcacao(s: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : s;
}

/** Link do Google Calendar para a marcação de um item do trabalho. */
export function urlAgenda(t: Trabalho, i: TrabalhoItem): string {
  const detalhes = [
    t.contacto ? `Contacto: ${t.contacto}` : "",
    i.observacoes ? `Observações: ${i.observacoes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return googleCalendarUrl({
    titulo: `Visita ${t.referencia ?? ""} - ${i.especialidade_codigo ?? ""} - ${t.cliente ?? ""}`,
    inicio: i.data_marcacao as string,
    localizacao: [t.endereco, t.localidade].filter(Boolean).join(", "),
    detalhes,
  });
}

const chaveMarcacao = (i: TrabalhoItem) =>
  `${i.especialidade_id ?? ""}|${(i.data_marcacao ?? "").slice(0, 16)}`;

/**
 * Itens com marcação nova ou alterada: compara por multiset de
 * (especialidade, data/hora até ao minuto). Marcações vazias ignoram-se.
 */
export function marcacoesNovas(
  anteriores: TrabalhoItem[] | null | undefined,
  atuais: TrabalhoItem[],
): TrabalhoItem[] {
  const contagem = new Map<string, number>();
  for (const i of anteriores ?? []) {
    if (!i.data_marcacao) continue;
    const k = chaveMarcacao(i);
    contagem.set(k, (contagem.get(k) ?? 0) + 1);
  }
  const novos: TrabalhoItem[] = [];
  for (const i of atuais) {
    if (!i.data_marcacao) continue;
    const k = chaveMarcacao(i);
    const n = contagem.get(k) ?? 0;
    if (n > 0) contagem.set(k, n - 1);
    else novos.push(i);
  }
  return novos;
}
