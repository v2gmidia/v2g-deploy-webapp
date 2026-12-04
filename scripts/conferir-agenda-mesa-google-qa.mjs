import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { NextRequest, NextResponse } from "next/server.js";
import { ambienteTs } from "./test-utils/ts-isolado.mjs";

const email = "gestor.qa@v2gmidia.com.br";
const id = "09908b66-9dcd-4b55-87ea-ad0cf109b009";
const escopoAgenda = "https://www.googleapis.com/auth/calendar.events.owned.readonly";
const origem = "https://v2g-webapp-qa.vercel.app";
const env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://zskpijnqgkqwxksqmzmf.supabase.co",
  V2G_AGENDA_MESA_QA_OPERADOR_ID: id,
  V2G_AGENDA_MESA_QA_GOOGLE_EMAIL: email,
  V2G_AGENDA_MESA_QA_BOOKING_URL: "https://calendar.google.com/calendar/appointments/schedules/teste",
  V2G_AGENDA_MESA_CLIENT_ID: "cliente-qa",
  V2G_AGENDA_MESA_CLIENT_SECRET: "segredo-ficticio",
  V2G_AGENDA_MESA_QA_CHAVE: Buffer.alloc(32, 1).toString("base64url"),
};
const modulo = "lib/agencia/agenda-da-mesa-google-qa.ts";

test("o pós-onboarding usa a configuração da Mesa do gestor mesmo sem a agenda do piloto", async () => {
  const agencyBusinessId = "bada357a-2f28-4ed0-997e-ff8a8553fca6";
  const businessId = "dbaa1126-be59-47a0-ab18-596c2c527415";
  const agencia = { id: "5d105104-61a6-41b1-8886-d8732701d705", email: "agencia@example.invalid", email_confirmed_at: "confirmado" };
  const estado = { concluido: true, businessId };
  let lidaAgendaDoGestor = false;
  let credencialSalva;
  let calendariosConsultados = [];
  const ambiente = ambienteTs({ env, ports: {
    "../marca/actions": { carregarMarcaAction: async () => estado },
    "./Conclusao": { Conclusao: () => null },
    "./agenda-actions": { carregarAgendaAction: async () => ({ status: "legado" }) },
    "../onboarding-editorial.css": {},
    "@/lib/multiconta/paginacao": { lerTodasPaginas: async () => [] },
    "@/lib/agencia/da-sessao": { carregarAgenciaDaSessao: async () => ({
      status: "agencia", origem: "vinculo", agencyBusinessId, contexto: { businessId },
    }) },
    "@/lib/supabase/server": { createClient: async () => ({
      auth: { getUser: async () => ({ data: { user: agencia } }) },
    }) },
    "@/lib/supabase/admin": { createAdminClient: () => ({ from: tabela => {
      if (tabela === "manager_accounts") return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { business_id: agencyBusinessId, operator_profile_id: id } }) }) }),
      };
      assert.equal(tabela, "manager_qa_google_calendar");
      lidaAgendaDoGestor = true;
      return {
        upsert: async dados => { credencialSalva = dados; return { error: null }; },
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: credencialSalva ?? null }) }) }),
      };
    } }) },
  }, fetch: async (alvo, init) => {
    const url = new URL(alvo);
    if (url.hostname === "oauth2.googleapis.com") {
      if (init.body.get("grant_type") === "authorization_code") return Response.json({
        access_token: "consentimento", refresh_token: "renovacao", scope: `email ${escopoAgenda}`,
      });
      assert.equal(init.body.get("grant_type"), "refresh_token");
      assert.equal(init.body.get("refresh_token"), "renovacao");
      return Response.json({ access_token: "leitura" });
    }
    if (url.hostname === "openidconnect.googleapis.com") return Response.json({ email, email_verified: true });
    assert.equal(url.href.startsWith("https://www.googleapis.com/calendar/"), true);
    if (url.searchParams.get("fields") === "accessRole") return Response.json({ accessRole: "owner" });
    assert.equal(init.headers.Authorization, "Bearer leitura");
    calendariosConsultados.push(decodeURIComponent(url.pathname.split("/")[4]));
    return Response.json({ items: [] });
  } });
  const pagina = ambiente.load("app/(fluxo)/onboarding/concluido/page.tsx").default;
  const { props } = await pagina();
  assert.equal(lidaAgendaDoGestor, true);
  assert.equal(props.agendaDaAgencia?.status, "indisponivel");
  assert.equal(props.agenda, undefined);

  const { configuracaoDaAgendaQA, concluirConsentimentoDaAgendaQA } = ambiente.load(modulo);
  assert.equal(await concluirConsentimentoDaAgendaQA(configuracaoDaAgendaQA(), "codigo-ficticio", "verificador-ficticio"), "conectada");
  const { props: conectado } = await pagina();
  assert.equal(conectado.agendaDaAgencia?.status, "aberto");
  assert.equal(conectado.agendaDaAgencia.url, env.V2G_AGENDA_MESA_QA_BOOKING_URL);
  assert.equal(conectado.agendaDaAgencia.codigo, "V2G-" + businessId.toUpperCase());
  assert.deepEqual(calendariosConsultados, [email]);
});

test("a autorização remota só é configurada no banco do QA e para um operador diferente do piloto", () => {
  const outroBanco = { ...env, NEXT_PUBLIC_SUPABASE_URL: "https://outro-banco.supabase.co" };
  const mesmoOperador = { ...env, V2G_AGENDA_MESA_OPERADOR_ID: id };
  for (const valores of [outroBanco, mesmoOperador]) {
    const ambiente = ambienteTs({ env: valores, ports: { "@/lib/supabase/server": {} } });
    assert.equal(ambiente.load(modulo).configuracaoDaAgendaQA(), null);
  }
});

test("somente o operador de QA autoriza e o retorno guarda o token cifrado após confirmar conta, escopo e calendário", async () => {
  let user = { id, email, email_confirmed_at: "confirmado", app_metadata: { papel: "operador" } };
  let respostaGoogle = { email_verified: true, email };
  let escopo = `openid https://www.googleapis.com/auth/userinfo.email ${escopoAgenda}`;
  let permissao = "owner";
  let pontaDaTroca;
  let autorizacao;
  let gravacoes = 0;
  let tentativas = 0;
  const ambiente = ambienteTs({ env, ports: {
    "next/server": { NextRequest, NextResponse },
    "@/lib/contratacao/acesso": { temAcessoWebApp: async () => true },
    "@/lib/supabase/server": { createClient: async () => ({ auth: { getUser: async () => ({ data: { user } }) } }) },
    "@/lib/supabase/admin": { createAdminClient: () => ({ from: tabela => {
      assert.equal(tabela, "manager_qa_google_calendar");
      return {
        upsert: async registro => { gravacoes++; autorizacao = registro; return { error: null }; },
        select: () => ({ eq: (_, operador) => ({ maybeSingle: async () => ({ data: operador === id ? autorizacao : null }) }) }),
      };
    } }) },
  }, fetch: async (alvo, init) => {
    const url = new URL(alvo);
    if (url.hostname === "oauth2.googleapis.com") {
      tentativas++;
      assert.equal(init.body.get("redirect_uri"), origem + "/auth/agenda-mesa-google/retorno");
      assert.equal(createHash("sha256").update(init.body.get("code_verifier")).digest("base64url"), pontaDaTroca);
      return Response.json({ access_token: "acesso-ficticio", refresh_token: "renovacao-ficticia", scope: escopo });
    }
    assert.equal(init.headers.Authorization, "Bearer acesso-ficticio");
    if (url.hostname === "openidconnect.googleapis.com") return Response.json(respostaGoogle);
    assert.equal(url.hostname, "www.googleapis.com");
    assert.ok(url.pathname.endsWith(`/${encodeURIComponent(email)}/events`));
    return Response.json({ accessRole: permissao });
  } });
  const { POST } = ambiente.load("app/auth/agenda-mesa-google/iniciar/route.ts");
  const { GET } = ambiente.load("app/auth/agenda-mesa-google/retorno/route.ts");
  const { configuracaoDaAgendaQA, fonteDaAgendaQA, COOKIE_AGENDA_QA } = ambiente.load(modulo);
  const iniciar = (origemDaPagina = origem) => POST(new NextRequest(origem + "/auth/agenda-mesa-google/iniciar", {
    method: "POST", headers: { origin: origemDaPagina },
  }));

  assert.equal((await iniciar("https://outro-dominio.example")).status, 404);
  user = { ...user, id: "outra-conta" };
  assert.equal((await iniciar()).status, 404);
  user = { ...user, id };

  async function voltar(cenario, { trocarState = false, usarCookie = true, perderSessao = false } = {}) {
    const inicio = await iniciar();
    assert.equal(inicio.status, 303);
    assert.match(inicio.headers.get("set-cookie"), /__Host-v2g-agenda-mesa-qa=.*Secure; HttpOnly; SameSite=lax/i);
    const urlGoogle = new URL(inicio.headers.get("location"));
    assert.equal(urlGoogle.hostname, "accounts.google.com");
    assert.equal(urlGoogle.searchParams.get("login_hint"), email);
    assert.ok(urlGoogle.searchParams.get("scope").includes(escopoAgenda));
    assert.ok(!urlGoogle.href.includes(env.V2G_AGENDA_MESA_CLIENT_SECRET));
    pontaDaTroca = urlGoogle.searchParams.get("code_challenge");
    const cookie = inicio.cookies.get(COOKIE_AGENDA_QA).value;
    const retorno = new URL(urlGoogle.searchParams.get("redirect_uri"));
    retorno.searchParams.set("state", trocarState ? "state-divergente" : urlGoogle.searchParams.get("state"));
    retorno.searchParams.set("code", "codigo-ficticio");
    if (perderSessao) user = null;
    const resposta = await GET(new NextRequest(retorno, { headers: usarCookie ? { cookie: COOKIE_AGENDA_QA + "=" + cookie } : {} }));
    if (perderSessao) user = { id, email, email_confirmed_at: "confirmado", app_metadata: { papel: "operador" } };
    assert.equal(new URL(resposta.headers.get("location")).search, "?estado=" + cenario);
    assert.match(resposta.headers.get("set-cookie"), /Max-Age=0/);
    assert.ok(!resposta.headers.get("location").includes("codigo-ficticio"));
  }

  await voltar("sessao", { trocarState: true });
  await voltar("sessao", { usarCookie: false });
  await voltar("sessao", { perderSessao: true });
  assert.equal(tentativas, 0);
  respostaGoogle = { email_verified: true, email: "outra@v2gmidia.com.br" };
  await voltar("conta");
  respostaGoogle = { email_verified: true, email };
  escopo = escopoAgenda;
  await voltar("falhou");
  escopo = `email ${escopoAgenda}`;
  permissao = "reader";
  await voltar("calendario");
  assert.equal(gravacoes, 0);
  permissao = "owner";
  await voltar("conectada");
  assert.equal(gravacoes, 1);
  assert.equal(autorizacao.operator_profile_id, id);
  assert.equal(autorizacao.calendar_id, email);
  assert.ok(!JSON.stringify(autorizacao).includes("renovacao-ficticia"));
  assert.equal((await fonteDaAgendaQA(configuracaoDaAgendaQA())).credenciais.refreshToken, "renovacao-ficticia");
});
