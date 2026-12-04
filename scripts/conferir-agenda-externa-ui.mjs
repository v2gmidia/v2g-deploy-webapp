import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { ambienteTs } from "./test-utils/ts-isolado.mjs";

const externa = await readFile("app/(fluxo)/onboarding/concluido/AgendaExterna.tsx", "utf8");
const propria = await readFile("app/(fluxo)/onboarding/concluido/AgendaPropria.tsx", "utf8");
const actions = await readFile("app/(fluxo)/onboarding/concluido/agenda-actions.ts", "utf8");

test("abrir a agenda externa nunca vira confirmação de reunião", () => {
  assert.match(externa, /Isso não prova que a reserva foi concluída/);
  assert.match(externa, /Abrir este link não reserva um horário/);
  assert.doesNotMatch(externa, /Já marquei|Reunião confirmada/);
});

test("retorno no mesmo navegador evita uma segunda abertura acidental", () => {
  assert.match(externa, /localStorage\.setItem/);
  assert.match(externa, /Se recebeu o e-mail de confirmação, não escolha outro horário/);
  assert.match(externa, /Não concluí a reserva ou não recebi o e-mail/);
});

test("reserva externa confirmada é somente leitura para cancelar e remarcar", () => {
  assert.match(propria, /!estado\.gerenciadaNoApp/);
  assert.match(propria, /Use o e-mail de confirmação para remarcar ou cancelar/);
});

test("conciliação externa vem antes de oferecer agenda interna livre", () => {
  const importacao = actions.indexOf("await importarReservaExterna");
  const horarios = actions.indexOf("await ocupacoesDaAgenda", importacao);
  assert.ok(importacao >= 0 && horarios > importacao);
  assert.match(actions, /reserva_externa_/);
});

test("reserva da página Google permanece confirmada após reabrir, acompanha remarcação e sai após cancelamento", async () => {
  const compra = { id: "pedido-1", business_id: "negocio-1", status: "payment_approved",
    cnpj: "00000000000191", buyer_name: "Agência teste", buyer_email: "agencia@example.invalid", buyer_profile_id: "agencia-1" };
  let reuniao = null;
  let evento = { id: "publico-1", etag: "v1", status: "confirmed", summary: "Reunião inicial V2G (Anunciante)",
    description: "<b>CNPJ do negócio atendido</b>: 00.000.000/0001-91", attendees: [{ email: compra.buyer_email }],
    start: { dateTime: "2026-12-01T14:00:00-03:00" }, end: { dateTime: "2026-12-01T14:25:00-03:00" } };
  let escritas = 0;
  const metodosGoogle = [];
  const env = { V2G_AGENDA_EXTERNA_READ_ENABLED: "true", V2G_AGENDA_PROPRIA_ENABLED: "true", GOOGLE_CALENDAR_ID: "agenda-teste",
    GOOGLE_CALENDAR_CLIENT_ID: "teste", GOOGLE_CALENDAR_CLIENT_SECRET: "teste", GOOGLE_CALENDAR_REFRESH_TOKEN: "teste" };
  const from = tabela => {
    const filtros = [];
    let alteracao;
    const executar = (varias = false) => {
      if (tabela === "onboarding_meetings" && alteracao) {
        assert.ok(!reuniao || filtros.every(aceita => aceita(reuniao)));
        reuniao = { id: "reserva-1", ...reuniao, ...alteracao };
        escritas++;
        return { data: reuniao, error: null };
      }
      const linha = { commercial_orders: compra, businesses: { id: "negocio-1", profile_id: "agencia-1" }, onboarding_meetings: reuniao }[tabela];
      const encontrada = linha && filtros.every(aceita => aceita(linha)) ? linha : null;
      return { data: varias ? (encontrada ? [encontrada] : []) : encontrada, error: null };
    };
    const consulta = {
      select: () => consulta, order: () => consulta, limit: () => consulta,
      eq: (campo, valor) => { filtros.push(linha => linha[campo] === valor); return consulta; },
      in: (campo, valores) => { filtros.push(linha => valores.includes(linha[campo])); return consulta; },
      insert: dados => { alteracao = dados; return consulta; },
      update: dados => { alteracao = dados; return consulta; },
      single: () => executar(), maybeSingle: () => executar(), range: () => executar(true),
      then: resolve => resolve(executar()),
    };
    return consulta;
  };
  const { carregarAgendaAction, cancelarReservaAction } = ambienteTs({
    env,
    ports: {
      "next/cache": { revalidatePath: () => {} },
      "@/lib/multiconta/ativo": { negocioAtivoDaSessao: async () => ({ status: "selecionado", negocio: { id: "negocio-1" } }) },
      "@/lib/onboarding/conclusao": { estadoDaConclusao: () => ({ concluido: true }) },
      "@/lib/supabase/server": { createClient: async () => ({ from, auth: { getUser: async () => ({ data: {
        user: { id: "agencia-1", email: compra.buyer_email, email_confirmed_at: "confirmado" },
      } }) } }) },
      "@/lib/supabase/admin": { createAdminClient: () => ({ from }) },
    },
    fetch: async (alvo, opcoes) => {
      const url = new URL(alvo);
      if (url.hostname === "oauth2.googleapis.com") return Response.json({ access_token: "simulado" });
      metodosGoogle.push(opcoes.method);
      assert.equal(opcoes.method, "GET");
      if (url.pathname.endsWith("/events/publico-1")) return Response.json(evento);
      if (url.pathname.endsWith("/events")) return Response.json({ items: [evento] });
      assert.fail(`URL Google inesperada no ensaio: ${url.pathname}`);
    },
  }).load("app/(fluxo)/onboarding/concluido/agenda-actions.ts");

  const primeira = await carregarAgendaAction("negocio-1");
  assert.equal(primeira.status, "confirmada");
  assert.equal(primeira.inicio, "2026-12-01T17:00:00.000Z");
  assert.equal((await carregarAgendaAction("negocio-1")).status, "confirmada");
  const cancelamentoPeloApp = await cancelarReservaAction("negocio-1");
  assert.equal(cancelamentoPeloApp.status, "confirmada");
  assert.equal(cancelamentoPeloApp.gerenciadaNoApp, false);
  assert.equal(escritas, 1);

  evento = { ...evento, etag: "v2", start: { dateTime: "2026-12-01T16:00:00-03:00" }, end: { dateTime: "2026-12-01T16:25:00-03:00" } };
  assert.equal((await carregarAgendaAction("negocio-1")).inicio, "2026-12-01T19:00:00.000Z");
  assert.equal(reuniao.id, "reserva-1");
  assert.equal(reuniao.google_etag, "v2");

  env.V2G_AGENDA_PROPRIA_ENABLED = "false";
  evento = { id: "publico-1", status: "cancelled" };
  assert.equal((await carregarAgendaAction("negocio-1")).status, "legado");
  assert.equal(reuniao.status, "cancelled");
  assert.equal(escritas, 3);
  assert.ok(metodosGoogle.length >= 5);
  assert.ok(metodosGoogle.every(metodo => metodo === "GET"));
});
