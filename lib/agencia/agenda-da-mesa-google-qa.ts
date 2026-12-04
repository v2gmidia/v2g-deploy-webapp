import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { temAcessoWebApp } from "@/lib/contratacao/acesso";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { FonteGoogleDaMesa } from "@/lib/agenda/google";
import { UUID_AGENCIA } from "./contexto";

export const ORIGEM_AGENDA_QA = "https://v2g-webapp-qa.vercel.app";
export const PAGINA_AGENDA_QA = "/supergestor/reunioes/conectar-google";
export const CAMINHO_AUTORIZAR = "/auth/agenda-mesa-google/iniciar";
export const RETORNO_AGENDA_QA = ORIGEM_AGENDA_QA + "/auth/agenda-mesa-google/retorno";
export const COOKIE_AGENDA_QA = "__Host-v2g-agenda-mesa-qa";
export const DURACAO_CONSENTIMENTO_S = 600;
const ESCOPO_AGENDA = "https://www.googleapis.com/auth/calendar.events.owned.readonly";
const ESCOPO_EMAIL = "https://www.googleapis.com/auth/userinfo.email";

export function urlDeReservasDaMesa(url?: string) {
  return url && /^https:\/\/calendar\.google\.com\/calendar\/appointments\/schedules\/[\w-]+\/?$/.test(url) ? url : null;
}

export function configuracaoDaAgendaQA() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://zskpijnqgkqwxksqmzmf.supabase.co") return null;
  const operadorId = process.env.V2G_AGENDA_MESA_QA_OPERADOR_ID?.trim();
  const email = process.env.V2G_AGENDA_MESA_QA_GOOGLE_EMAIL?.trim().toLowerCase();
  const calendarId = process.env.V2G_AGENDA_MESA_QA_CALENDAR_ID?.trim() || email;
  const bookingUrl = urlDeReservasDaMesa(process.env.V2G_AGENDA_MESA_QA_BOOKING_URL?.trim());
  const clientId = process.env.V2G_AGENDA_MESA_CLIENT_ID?.trim();
  const clientSecret = process.env.V2G_AGENDA_MESA_CLIENT_SECRET;
  const chave = process.env.V2G_AGENDA_MESA_QA_CHAVE?.trim();
  if (!operadorId || !UUID_AGENCIA.test(operadorId) || operadorId === process.env.V2G_AGENDA_MESA_OPERADOR_ID?.trim()
    || !email?.endsWith("@v2gmidia.com.br")
    || !calendarId || !bookingUrl || !clientId || !clientSecret || !chave || !/^[A-Za-z0-9_-]{43}$/.test(chave)) return null;
  return { operadorId, email, calendarId, bookingUrl, clientId, clientSecret, chave: Buffer.from(chave, "base64url") };
}

type ConfiguracaoQA = NonNullable<ReturnType<typeof configuracaoDaAgendaQA>>;

export async function sessaoDaAgendaQA(config: ConfiguracaoQA) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return !error && user?.id === config.operadorId && user.email_confirmed_at
    && user.email?.trim().toLowerCase() === config.email && user.app_metadata.papel === "operador"
    && await temAcessoWebApp(supabase, user) ? user : null;
}

function selar(texto: string, chave: Buffer, contexto: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", chave, iv);
  cipher.setAAD(Buffer.from(contexto));
  const dados = Buffer.concat([cipher.update(texto, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), dados]).toString("base64url");
}

function abrir(cifrado: string, chave: Buffer, contexto: string) {
  const dados = Buffer.from(cifrado, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", chave, dados.subarray(0, 12));
  decipher.setAAD(Buffer.from(contexto));
  decipher.setAuthTag(dados.subarray(12, 28));
  return Buffer.concat([decipher.update(dados.subarray(28)), decipher.final()]).toString("utf8");
}

function contextoDaConexao(tipo: "consentimento" | "token", config: ConfiguracaoQA) {
  return JSON.stringify([tipo, config.operadorId, config.email, config.calendarId, config.clientId]);
}

export function iniciarConsentimentoDaAgendaQA(config: ConfiguracaoQA) {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + DURACAO_CONSENTIMENTO_S * 1000;
  const cookie = selar(JSON.stringify({ state, verifier, expiresAt }), config.chave, contextoDaConexao("consentimento", config));
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: RETORNO_AGENDA_QA, response_type: "code",
    scope: `openid email ${ESCOPO_AGENDA}`, state, access_type: "offline", prompt: "consent",
    login_hint: config.email, code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();
  return { url, cookie };
}

export function verificadorDoConsentimentoDaAgendaQA(config: ConfiguracaoQA, cookie: string, state: string) {
  try {
    const contexto = JSON.parse(abrir(cookie, config.chave, contextoDaConexao("consentimento", config)));
    return contexto.state === state && contexto.expiresAt > Date.now() && typeof contexto.verifier === "string"
      ? contexto.verifier as string : null;
  } catch {
    return null;
  }
}

export async function concluirConsentimentoDaAgendaQA(config: ConfiguracaoQA, codigo: string, verifier: string) {
  const resposta = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      grant_type: "authorization_code", code: codigo, code_verifier: verifier, redirect_uri: RETORNO_AGENDA_QA,
      client_id: config.clientId, client_secret: config.clientSecret,
    }),
  });
  if (!resposta.ok) return "falhou";
  const { access_token, refresh_token, scope, refresh_token_expires_in } = await resposta.json();
  const escopos = new Set(typeof scope === "string" ? scope.split(/\s+/).map((item: string) => item === "email" ? ESCOPO_EMAIL : item) : []);
  // Google pode omitir 'openid' na resposta de escopos. A identidade é validada na API UserInfo.
  escopos.delete("openid");
  if (typeof access_token !== "string" || !access_token || typeof refresh_token !== "string" || !refresh_token
    || escopos.size !== 2 || !escopos.has(ESCOPO_AGENDA) || !escopos.has(ESCOPO_EMAIL)) return "falhou";

  const init = { cache: "no-store" as const, signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${access_token}` } };
  const identidade = await fetch("https://openidconnect.googleapis.com/v1/userinfo", init);
  if (!identidade.ok) return "falhou";
  const conta = await identidade.json();
  if (conta.email_verified !== true || typeof conta.email !== "string" || conta.email.toLowerCase() !== config.email) return "conta";
  const agenda = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(config.calendarId)}/events?maxResults=1&fields=accessRole`, init);
  if (!agenda.ok || (await agenda.json()).accessRole !== "owner") return "calendario";

  const expira = typeof refresh_token_expires_in === "number" && Number.isSafeInteger(refresh_token_expires_in)
    && refresh_token_expires_in > 0 && refresh_token_expires_in < 315360000
    ? new Date(Date.now() + refresh_token_expires_in * 1000).toISOString() : null;
  const { error } = await createAdminClient().from("manager_qa_google_calendar").upsert({
    operator_profile_id: config.operadorId, calendar_id: config.calendarId,
    encrypted_refresh_token: selar(refresh_token, config.chave, contextoDaConexao("token", config)),
    authorized_at: new Date().toISOString(), expires_at: expira,
  });
  return error ? "falhou" : "conectada";
}

export async function fonteDaAgendaQA(config: ConfiguracaoQA): Promise<FonteGoogleDaMesa | null> {
  const { data, error } = await createAdminClient().from("manager_qa_google_calendar")
    .select("calendar_id,encrypted_refresh_token,expires_at").eq("operator_profile_id", config.operadorId).maybeSingle();
  if (error) throw new Error("conexao_da_agenda_qa_indisponivel");
  if (!data || data.calendar_id !== config.calendarId || (data.expires_at && Date.parse(data.expires_at) <= Date.now())) return null;
  try {
    return {
      calendarId: config.calendarId,
      credenciais: { clientId: config.clientId, clientSecret: config.clientSecret,
        refreshToken: abrir(data.encrypted_refresh_token, config.chave, contextoDaConexao("token", config)) },
    };
  } catch {
    return null;
  }
}
