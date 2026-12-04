import { horarioConfirmadoGoogle, type EventoExternoParaConciliar } from "../agenda/conciliacao.ts";
import { UUID_AGENCIA } from "./contexto.ts";
import { dataHoraNaAgenda } from "./agenda-da-mesa.ts";

export const TITULO_AGENDA_DA_MESA = "Reunião de acessos V2G";
export const CAMPO_CODIGO_DA_MESA = "Código da reunião V2G";

export type DestinoDaReservaDaMesa = { clienteId: string; emailVerificado: string };
type ReservaDaMesa = { eventoId: string; horario: string; inicio: string; fim: string };

export function codigoDaReuniao(clienteId: string) {
  return `V2G-${clienteId.toUpperCase()}`;
}

const PADRAO_CODIGO = /C[oó]digo da reuni[aã]o V2G\s*:?\s*V2G-([\da-f-]{36})(?![\w-])/giu;

/** Recebe eventos do calendário autorizado e somente vínculos obtidos no servidor. */
export function conciliarEventosDaMesa(eventos: readonly EventoExternoParaConciliar[], destinos: readonly DestinoDaReservaDaMesa[]) {
  const porCliente = new Map<string, DestinoDaReservaDaMesa[]>();
  for (const destino of destinos) {
    if (UUID_AGENCIA.test(destino.clienteId) && destino.emailVerificado.trim())
      porCliente.set(destino.clienteId, [...(porCliente.get(destino.clienteId) ?? []), destino]);
  }

  const porEvento = new Map<string, ReservaDaMesa & { clienteId: string }>();
  const emRevisao = new Set<string>();
  for (const evento of eventos) {
    if (evento.status !== "confirmed" || evento.businessId != null
      || (evento.resumo !== TITULO_AGENDA_DA_MESA && !evento.resumo?.startsWith(`${TITULO_AGENDA_DA_MESA} (`))) continue;
    const descricao = evento.descricao?.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;|\*/gi, " ") ?? "";
    const codigos = new Set([...descricao.matchAll(PADRAO_CODIGO)].map(match => match[1]!.toLowerCase()));
    if (codigos.size !== 1) {
      for (const codigo of codigos) if (porCliente.has(codigo)) emRevisao.add(codigo);
      continue;
    }
    const [clienteId] = codigos;
    if (!clienteId || !porCliente.has(clienteId)) continue;
    const candidatos = porCliente.get(clienteId)!;
    const participantes = evento.participantes.map(email => email.trim().toLowerCase());
    const horario = horarioConfirmadoGoogle(evento.inicio, evento.fim);
    if (candidatos.length !== 1 || !participantes.includes(candidatos[0]!.emailVerificado.trim().toLowerCase())
      || !evento.id || !evento.etag || !horario) {
      emRevisao.add(clienteId);
      continue;
    }
    const reserva = { clienteId, eventoId: evento.id, horario: dataHoraNaAgenda(new Date(horario.inicio)),
      inicio: horario.inicio, fim: horario.fim };
    const existente = porEvento.get(evento.id);
    if (existente && (existente.clienteId !== clienteId || existente.inicio !== reserva.inicio || existente.fim !== reserva.fim)) {
      emRevisao.add(existente.clienteId);
      emRevisao.add(clienteId);
    } else porEvento.set(evento.id, reserva);
  }

  const reservas = new Map<string, ReservaDaMesa>();
  for (const { clienteId, ...reserva } of porEvento.values()) {
    if (reservas.has(clienteId)) emRevisao.add(clienteId);
    else reservas.set(clienteId, reserva);
  }
  for (const clienteId of emRevisao) reservas.delete(clienteId);
  return { reservas, emRevisao };
}
