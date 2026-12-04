import "server-only";

import { randomUUID } from "node:crypto";
import type { IntervaloOcupado } from "./regras";
import { CriacaoGoogleRecusada, rejeicaoDefinitivaDaCriacao } from "./falhas-criacao";

const API = "https://www.googleapis.com/calendar/v3";

export function agendaGoogleConfigurada(): boolean {
  return process.env.V2G_AGENDA_PROPRIA_ENABLED === "true"
    && !!process.env.GOOGLE_CALENDAR_CLIENT_ID
    && !!process.env.GOOGLE_CALENDAR_CLIENT_SECRET
    && !!process.env.GOOGLE_CALENDAR_REFRESH_TOKEN
    && !!process.env.GOOGLE_CALENDAR_ID;
}

/** Leitura da agenda externa pode ser ligada sem autorizar o WebApp a criar ou apagar eventos. */
export function agendaGoogleLeituraConfigurada(): boolean {
  return (agendaGoogleConfigurada() || process.env.V2G_AGENDA_EXTERNA_READ_ENABLED === "true")
    && !!process.env.GOOGLE_CALENDAR_CLIENT_ID
    && !!process.env.GOOGLE_CALENDAR_CLIENT_SECRET
    && !!process.env.GOOGLE_CALENDAR_REFRESH_TOKEN
    && !!process.env.GOOGLE_CALENDAR_ID;
}

export function calendarIdConfigurado(): string | null {
  return agendaGoogleConfigurada() ? process.env.GOOGLE_CALENDAR_ID! : null;
}


export function calendarIdLeituraConfigurado(): string | null {
  return agendaGoogleLeituraConfigurada() ? process.env.GOOGLE_CALENDAR_ID! : null;
}

type CredenciaisGoogle = { clientId: string; clientSecret: string; refreshToken: string };
export type FonteGoogleDaMesa = { calendarId: string; credenciais: CredenciaisGoogle };
export class AutorizacaoGoogleExpirada extends Error {}

async function accessToken(credenciais?: CredenciaisGoogle): Promise<string> {
  const { clientId, clientSecret, refreshToken } = credenciais ?? {
    clientId: process.env.GOOGLE_CALENDAR_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_CALENDAR_REFRESH_TOKEN,
  };
  if (!clientId || !clientSecret || !refreshToken)
    throw new Error("agenda_nao_configurada");
  const corpo = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  const resposta = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: corpo, cache: "no-store", signal: AbortSignal.timeout(10000),
  });
  if (!resposta.ok) {
    const dados = resposta.status === 400 ? await resposta.json().catch(() => null) : null;
    if (dados?.error === "invalid_grant") throw new AutorizacaoGoogleExpirada("falha_autorizacao_google");
    throw new Error("falha_autorizacao_google");
  }
  const dados: unknown = await resposta.json();
  if (!dados || typeof dados !== "object" || !("access_token" in dados)
    || typeof dados.access_token !== "string") throw new Error("token_google_ausente");
  return dados.access_token;
}

async function chamarGoogle(caminho: string, init: RequestInit, credenciais?: CredenciaisGoogle): Promise<Response> {
  const token = await accessToken(credenciais);
  return fetch(`${API}${caminho}`, {
    ...init, cache: "no-store", signal: AbortSignal.timeout(10000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers },
  });
}

export async function ocupacoesGoogle(inicio: Date, fim: Date): Promise<IntervaloOcupado[]> {
  const calendarId = calendarIdConfigurado();
  if (!calendarId) throw new Error("agenda_nao_configurada");
  const resposta = await chamarGoogle("/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin: inicio.toISOString(), timeMax: fim.toISOString(),
      timeZone: "America/Sao_Paulo", items: [{ id: calendarId }] }),
  });
  if (!resposta.ok) throw new Error("falha_disponibilidade_google");
  const dados: unknown = await resposta.json();
  if (!dados || typeof dados !== "object" || !("calendars" in dados))
    throw new Error("resposta_disponibilidade_invalida");
  const calendarios = dados.calendars as Record<string, { errors?: unknown[]; busy?: { start: string; end: string }[] }>;
  const calendario = calendarios[calendarId];
  if (!calendario || calendario.errors?.length || !Array.isArray(calendario.busy))
    throw new Error("calendario_indisponivel");
  return calendario.busy.map((item) => ({ inicio: new Date(item.start), fim: new Date(item.end) }));
}

export interface EventoGoogleCriado {
  id: string;
  etag: string;
  htmlLink: string | null;
}

export async function criarEventoGoogle(entrada: {
  eventId: string;
  inicio: string;
  fim: string;
  email: string;
  nome: string;
  businessId: string;
  descricao: string;
}): Promise<EventoGoogleCriado> {
  const calendarId = calendarIdConfigurado();
  if (!calendarId) throw new Error("agenda_nao_configurada");
  const params = new URLSearchParams({ sendUpdates: "all", conferenceDataVersion: "1" });
  const resposta = await chamarGoogle(`/calendars/${encodeURIComponent(calendarId)}/events?${params}`, {
    method: "POST",
    body: JSON.stringify({
      id: entrada.eventId,
      summary: `Reunião inicial V2G (${entrada.nome})`,
      description: entrada.descricao,
      start: { dateTime: entrada.inicio, timeZone: "America/Sao_Paulo" },
      end: { dateTime: entrada.fim, timeZone: "America/Sao_Paulo" },
      attendees: [{ email: entrada.email }],
      guestsCanInviteOthers: false,
      conferenceData: { createRequest: { requestId: randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
      extendedProperties: { private: { v2gBusinessId: entrada.businessId } },
    }),
  });
  if (!resposta.ok) {
    if (rejeicaoDefinitivaDaCriacao(resposta.status))
      throw new CriacaoGoogleRecusada(resposta.status);
    throw new Error("falha_criacao_google");
  }
  const dados: unknown = await resposta.json();
  if (!dados || typeof dados !== "object" || !("id" in dados) || !("etag" in dados)
    || typeof dados.id !== "string" || typeof dados.etag !== "string")
    throw new Error("evento_google_sem_identificador");
  return { id: dados.id, etag: dados.etag,
    htmlLink: "htmlLink" in dados && typeof dados.htmlLink === "string" ? dados.htmlLink : null };
}

export type EventoExternoGoogle = {
  id: string; etag: string | null; status: string; htmlLink: string | null; businessId: string | null;
  resumo: string | null; descricao: string | null; inicio: string | null; fim: string | null;
  participantes: string[];
};

function normalizarEventoGoogle(dados: unknown): EventoExternoGoogle | null {
  if (!dados || typeof dados !== "object") return null;
  const evento = dados as Record<string, unknown>;
  if (typeof evento.id !== "string" || !evento.id) return null;
  const campo = (nome: string) => typeof evento[nome] === "string" ? evento[nome] : null;
  const instante = (nome: "start" | "end") => {
    const bloco = evento[nome];
    return bloco && typeof bloco === "object" && "dateTime" in bloco && typeof bloco.dateTime === "string" ? bloco.dateTime : null;
  };
  const participantes = Array.isArray(evento.attendees)
    ? evento.attendees.flatMap((item: unknown) => item && typeof item === "object" && "email" in item && typeof item.email === "string" ? [item.email] : [])
    : [];
  const privado = "extendedProperties" in dados && dados.extendedProperties && typeof dados.extendedProperties === "object"
    && "private" in dados.extendedProperties && dados.extendedProperties.private && typeof dados.extendedProperties.private === "object"
    ? dados.extendedProperties.private : null;
  return {
    id: evento.id, etag: campo("etag"), status: campo("status") ?? "unknown",
    businessId: privado && "v2gBusinessId" in privado && typeof privado.v2gBusinessId === "string" ? privado.v2gBusinessId : null,
    htmlLink: campo("htmlLink"), resumo: campo("summary"), descricao: campo("description"),
    inicio: instante("start"), fim: instante("end"), participantes,
  };
}

export async function lerEventoGoogle(eventId: string): Promise<EventoExternoGoogle | null> {
  const calendarId = calendarIdLeituraConfigurado();
  if (!calendarId) throw new Error("agenda_nao_configurada");
  const resposta = await chamarGoogle(`/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`, { method: "GET" });
  if (resposta.status === 404 || resposta.status === 410) return null;
  if (!resposta.ok) throw new Error("falha_leitura_evento_google");
  const evento = normalizarEventoGoogle(await resposta.json());
  if (!evento || evento.id !== eventId) throw new Error("evento_google_invalido");
  return evento;
}

/** Lista somente uma janela limitada; não cria, altera nem responde eventos. */
export async function listarEventosExternosGoogle(inicio: Date, fim: Date): Promise<EventoExternoGoogle[]> {
  const calendarId = calendarIdLeituraConfigurado();
  if (!calendarId) throw new Error("agenda_nao_configurada");
  return listarEventosDoCalendario(calendarId, inicio, fim);
}

export function fonteGoogleDaMesa(): FonteGoogleDaMesa | null {
  const calendarId = process.env.V2G_AGENDA_MESA_CALENDAR_ID?.trim();
  const clientIdDaMesa = process.env.V2G_AGENDA_MESA_CLIENT_ID;
  const clientSecretDaMesa = process.env.V2G_AGENDA_MESA_CLIENT_SECRET;
  const refreshTokenDaMesa = process.env.V2G_AGENDA_MESA_REFRESH_TOKEN;
  const credenciais = clientIdDaMesa || clientSecretDaMesa
    ? { clientId: clientIdDaMesa, clientSecret: clientSecretDaMesa, refreshToken: refreshTokenDaMesa }
    : {
      clientId: process.env.GOOGLE_CALENDAR_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
      refreshToken: refreshTokenDaMesa || process.env.GOOGLE_CALENDAR_REFRESH_TOKEN,
    };
  const { clientId, clientSecret, refreshToken } = credenciais;
  return calendarId && clientId && clientSecret && refreshToken
    ? { calendarId, credenciais: { clientId, clientSecret, refreshToken } } : null;
}

export function agendaDaMesaGoogleConfigurada() {
  return fonteGoogleDaMesa() !== null;
}

export async function listarEventosDaMesaGoogle(inicio: Date, fim: Date,
  fonte = fonteGoogleDaMesa()): Promise<EventoExternoGoogle[]> {
  if (!fonte) throw new Error("agenda_da_mesa_nao_configurada");
  return listarEventosDoCalendario(fonte.calendarId, inicio, fim, fonte.credenciais);
}

async function listarEventosDoCalendario(calendarId: string, inicio: Date, fim: Date, credenciais?: CredenciaisGoogle): Promise<EventoExternoGoogle[]> {
  const encontrados: EventoExternoGoogle[] = [];
  let pageToken: string | null = null;
  do {
    const params = new URLSearchParams({
      timeMin: inicio.toISOString(), timeMax: fim.toISOString(), singleEvents: "true",
      showDeleted: "true", maxResults: "2500",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const resposta = await chamarGoogle(`/calendars/${encodeURIComponent(calendarId)}/events?${params}`, { method: "GET" }, credenciais);
    if (!resposta.ok) throw new Error("falha_listagem_eventos_google");
    const dados: unknown = await resposta.json();
    if (!dados || typeof dados !== "object" || !("items" in dados) || !Array.isArray(dados.items))
      throw new Error("listagem_eventos_google_invalida");
    for (const bruto of dados.items) {
      const evento = normalizarEventoGoogle(bruto);
      if (evento) encontrados.push(evento);
    }
    pageToken = "nextPageToken" in dados && typeof dados.nextPageToken === "string" ? dados.nextPageToken : null;
  } while (pageToken);
  return encontrados;
}

export async function apagarEventoGoogle(eventId: string): Promise<boolean> {
  const calendarId = calendarIdConfigurado();
  if (!calendarId) return false;
  const resposta = await chamarGoogle(`/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}?sendUpdates=all`, { method: "DELETE" });
  return resposta.ok || resposta.status === 404 || resposta.status === 410;
}
