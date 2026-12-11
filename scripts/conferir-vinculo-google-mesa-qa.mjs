import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { ambienteTs } from "./test-utils/ts-isolado.mjs";

const { PGlite } = await import(pathToFileURL(process.env.V2G_PGLITE_MODULE
  ?? "C:/Users/victo/v2g-finance/node_modules/@electric-sql/pglite/dist/index.js").href);
const banco = new PGlite();
const uuid = n => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [agencia, anunciante, titular, gestor, outroGestor, outroAnunciante] = [1, 20, 3, 4, 5, 6].map(uuid);
const mcc = "9999999900";
const customer = "9999999901";

await banco.exec(`
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  create function auth.jwt() returns jsonb language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true), '')::jsonb
  $$;
  create table auth.users(id uuid primary key, raw_app_meta_data jsonb, email_confirmed_at timestamptz default now());
  create table public.profiles(id uuid primary key);
  create table public.businesses(id uuid primary key, profile_id uuid, name text, is_active boolean, dados_ficticios boolean, onboarding jsonb);
  create table public.agency_enrollment_qa(agency_business_id uuid primary key, owner_profile_id uuid, slots smallint, expires_at timestamptz);
  create table public.agency_advertisers(advertiser_business_id uuid primary key, agency_business_id uuid,
    owner_profile_id uuid, revoked_at timestamptz, legacy_shared_business boolean);
  create table public.manager_accounts(business_id uuid primary key, operator_profile_id uuid);
`);
const sql = nome => readFileSync(new URL(`../docs/qa/vinculo-google-mesa/${nome}.sql`, import.meta.url), "utf8");
const estadoInstalacao = async () => (await banco.query(sql("conferir"))).rows[0];
const antesDeInstalar = await estadoInstalacao();
await banco.exec(sql("instalar"));
for (const pessoa of [titular, gestor, outroGestor]) {
  await banco.query("insert into public.profiles values ($1)", [pessoa]);
  await banco.query("insert into auth.users values ($1, $2)", [pessoa, JSON.stringify({ papel: pessoa === titular ? "cliente" : "operador" })]);
}
await banco.query("insert into public.businesses values ($1, $2, 'Agência de teste', true, true), ($3, $2, 'Cliente de teste', true, true), ($4, $2, 'Cliente sem relação', true, true)",
  [agencia, titular, anunciante, outroAnunciante]);
await banco.query("insert into public.agency_enrollment_qa values ($1, $2, 1, now() + interval '1 day')", [agencia, titular]);
await banco.query("insert into public.agency_advertisers values ($1, $2, $3, null, false)", [anunciante, agencia, titular]);
await banco.query("insert into public.manager_accounts values ($1, $2)", [agencia, gestor]);

const rpcs = {
  listar_fichas_google_mesa_qa: ["select * from public.listar_fichas_google_mesa_qa()", []],
  vinculo_google_mesa_qa: ["select * from public.vinculo_google_mesa_qa($1, $2)", ["p_business_id", "p_confirmar"]],
  ler_relatorios_google_mesa_qa: [
    "select business_id, mcc_id, customer_id, fonte, cadencia, desde::text, ate::text, texto from public.ler_relatorios_google_mesa_qa($1)",
    ["p_business_id"],
  ],
};
let sessao;
const chamadas = [];
const mock = {
  "server-only": "export {};",
  "@/lib/supabase/server": "export const createClient = async () => globalThis.__vinculoGoogleQaLocal();",
  "next/cache": "export const revalidatePath = (...args) => globalThis.__vinculoGoogleRevalidar(...args);",
};
const hook = registerHooks({
  resolve(s, c, next) {
    if (Object.hasOwn(mock, s)) return { url: "google-qa-teste:" + s, shortCircuit: true };
    if (s === "./vinculo-google-qa" || s === "./contrato-metricas") return next(s + ".ts", c);
    if (s === "@/lib/gestor/vinculo-google-qa-servidor") {
      return { url: new URL("../lib/gestor/vinculo-google-qa-servidor.ts", import.meta.url).href, shortCircuit: true };
    }
    return next(s, c);
  },
  load(u, c, next) {
    if (u.startsWith("google-qa-teste:")) return { format: "module", source: mock[u.slice("google-qa-teste:".length)], shortCircuit: true };
    return next(u, c);
  },
});
async function sessaoSql(id, papel) {
  await banco.query("select set_config('request.jwt.claim.sub', $1, false), set_config('request.jwt.claims', $2, false)",
    [id ?? "", JSON.stringify({ app_metadata: { papel } })]);
}

globalThis.__vinculoGoogleRevalidar = caminho => chamadas.push(caminho);
globalThis.__vinculoGoogleQaLocal = () => ({
  auth: { getUser: async () => ({ data: { user: sessao && { id: sessao.id, app_metadata: { papel: sessao.papel } } }, error: null }) },
  async rpc(nome, args) {
    chamadas.push({ nome, args });
    await sessaoSql(sessao.id, sessao.papel);
    await banco.exec("set role authenticated");
    try {
      const [sql, parametros] = rpcs[nome];
      const r = await banco.query(sql, parametros.map(campo => args[campo]));
      return { data: r.rows, error: null };
    } catch (error) { return { data: null, error }; }
    finally { await banco.exec("reset role"); }
  },
});
const envQaAnterior = process.env.NEXT_PUBLIC_SUPABASE_URL;
const flagAnterior = process.env.V2G_MESA_GOOGLE_QA_ENABLED;
const qa = "https://zskpijnqgkqwxksqmzmf.supabase.co";
const { vinculosGoogleDaMesaAutenticada } = await import("../lib/gestor/vinculo-google-qa-servidor.ts");
const { confirmarVinculoGoogle } = await import("../app/(supergestor)/supergestor/clientes/[businessId]/google/actions.ts");
const rotaDaFicha = "app/(supergestor)/supergestor/clientes/[businessId]/google";
const paginaDaFicha = ambienteTs({ ports: {
  "next/navigation": { notFound() { throw new Error("ficha_google_nao_encontrada"); } },
  "@/lib/gestor/vinculo-google-qa-servidor": { vinculosGoogleDaMesaAutenticada },
  "./actions": { confirmarVinculoGoogle },
  "@/app/exemplo/mesa-gestor/relatorios-google/relatorios.module.css": { default: {} },
  "./relatorios.module.css": { default: {} },
} }).load(`${rotaDaFicha}/page.tsx`).default;
const renderizarFicha = async id => renderToStaticMarkup(await paginaDaFicha({ params: Promise.resolve({ businessId: id }) }));
const abrirServico = async (id = gestor, papel = "operador") => {
  sessao = id ? { id, papel } : null;
  return vinculosGoogleDaMesaAutenticada();
};
const restaurar = (nome, valor) => { if (valor === undefined) delete process.env[nome]; else process.env[nome] = valor; };
after(async () => {
  restaurar("NEXT_PUBLIC_SUPABASE_URL", envQaAnterior);
  restaurar("V2G_MESA_GOOGLE_QA_ENABLED", flagAnterior);
  hook.deregister();
  delete globalThis.__vinculoGoogleQaLocal;
  delete globalThis.__vinculoGoogleRevalidar;
  await banco.close();
});

test("preflight identifica schema limpo, instalação completa e permissão divergente", async () => {
  assert.deepEqual(antesDeInstalar, { estado: "pronto_para_instalar", dependencias: [], objetos_presentes: 0 });
  const instalado = { estado: "instalado_e_conferido", dependencias: [], objetos_presentes: 11 };
  assert.deepEqual(await estadoInstalacao(), instalado);
  for (const [permissao, papel] of [
    ["execute on function public.gravar_relatorios_google_mesa_qa(uuid,text,text,text,jsonb)", "authenticated"],
    ["execute on function mesa_google_qa_interno.gravar(uuid,text,text,text,jsonb)", "authenticated"],
    ["usage on schema mesa_google_qa_interno", "anon"],
    ["select on mesa_google_qa_interno.relatorios", "service_role"],
  ]) {
    await banco.exec(`grant ${permissao} to ${papel}`);
    try {
      assert.equal((await estadoInstalacao()).estado, "instalacao_parcial_ou_acesso_divergente", permissao);
    } finally {
      await banco.exec(`revoke ${permissao} from ${papel}`);
    }
  }
  assert.deepEqual(await estadoInstalacao(), instalado);
});

test("conferência da ficha Fleetlink distingue cadastro correto de outro negócio ou cadastro incompleto", async () => {
  const entrada = JSON.stringify({ respostas: { _entrada_agencia: { canal: "google", canalDaConta: "google",
    contaId: "8853948773", ficha: { tipoDocumento: "cnpj", documento: "21.428.334/0001-30", municipioId: 3303302, uf: "RJ" } } } });
  const conferir = async (id, pessoa = titular) => (await banco.query(sql("conferir-ficha-fleetlink"),
    [agencia, pessoa, id, gestor])).rows[0];
  assert.equal((await conferir(anunciante)).ficha_google_reconferida, false);
  await banco.query("update public.businesses set onboarding=$2::jsonb where id=$1", [anunciante, entrada]);
  try {
    const res = await conferir(anunciante);
    assert.ok(Object.values(res).every(v => v === true));
    const fora = await conferir(outroAnunciante);
    assert.equal(fora.relacao_ativa, false);
    assert.equal(fora.ficha_google_reconferida, false);
    assert.equal((await conferir(anunciante, outroGestor)).agencia_de_ensaio, false);
  } finally { await banco.query("update public.businesses set onboarding=null where id=$1", [anunciante]); }
});

test("fora do QA ou com flag desligada, não chama a operação", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = qa;
  delete process.env.V2G_MESA_GOOGLE_QA_ENABLED;
  assert.deepEqual(await (await abrirServico()).abrir(anunciante, true), { estado: "negado" });
  process.env.V2G_MESA_GOOGLE_QA_ENABLED = "true";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://outro-projeto.invalid";
  assert.deepEqual(await (await abrirServico()).listar(), []);
  assert.deepEqual(chamadas, []);
  process.env.NEXT_PUBLIC_SUPABASE_URL = qa;
});

test("gestor vê só sua ficha; cliente, outro operador e ID alheio não confirmam", async () => {
  assert.deepEqual(await (await abrirServico()).listar(), [{ businessId: anunciante, nome: "Cliente de teste" }]);
  assert.deepEqual(await (await abrirServico()).abrir(outroAnunciante, true), { estado: "negado" });
  assert.deepEqual(await (await abrirServico()).abrir(customer, true), { estado: "negado" });
  assert.deepEqual(await (await abrirServico(outroGestor)).abrir(anunciante, true), { estado: "negado" });
  assert.deepEqual(await (await abrirServico(titular, "cliente")).abrir(anunciante, true), { estado: "negado" });
  assert.deepEqual(await (await abrirServico(null)).abrir(anunciante, true), { estado: "negado" });
});

test("confirma a autorização preparada e relê o registro sem duplicar; ignora valores do formulário", async () => {
  const servico = await abrirServico();
  assert.equal((await servico.abrir(anunciante)).estado, "pendente");
  await banco.query("insert into mesa_google_qa_interno.vinculos (business_id,agency_id,owner_profile_id,mcc_id,customer_id,referencia_autorizacao,fonte_relatorios) values ($1,$2,$3,$4,$5,'autorização fictícia','teste_local')",
    [anunciante, agencia, titular, mcc, customer]);
  assert.equal((await servico.abrir(anunciante)).estado, "pronto");
  const formulario = new FormData();
  formulario.set("customer_id", "9999999902");
  formulario.set("gestor_id", outroGestor);
  assert.deepEqual(await confirmarVinculoGoogle(anunciante, {}, formulario), {});
  const { rows: [primeiro] } = await banco.query("select vinculado_em, vinculado_por, customer_id from mesa_google_qa_interno.vinculos");
  assert.equal(primeiro.vinculado_por, gestor);
  assert.equal(primeiro.customer_id, customer);
  assert.equal((await servico.abrir(anunciante)).estado, "vinculado");
  assert.deepEqual(await confirmarVinculoGoogle(anunciante, {}, formulario), {});
  assert.deepEqual((await banco.query("select vinculado_em, vinculado_por, customer_id from mesa_google_qa_interno.vinculos")).rows, [primeiro]);
  assert.ok(chamadas.includes(`/supergestor/clientes/${anunciante}/google`));
});

async function gravarComPapelDeServidor(nome, args) {
  assert.equal(nome, "gravar_relatorios_google_mesa_qa");
  await banco.exec("set role service_role");
  try {
    const { rows: [row] } = await banco.query("select public.gravar_relatorios_google_mesa_qa($1,$2,$3,$4,$5) as total",
      [args.p_business_id, args.p_mcc, args.p_customer, args.p_fonte, JSON.stringify(args.p_itens)]);
    return { data: row.total, error: null };
  } catch (error) { return { data: null, error }; }
  finally { await banco.exec("reset role"); }
}

test("relatórios do coletor chegam à ficha autorizada, com períodos fechados e sem duplicar", async () => {
  const { demonstrarCarteiraGoogle } = await import("../../webapp-supergestor-automacoes-local-25-11/exemplo-carteira-google.mjs");
  const { gravarRelatoriosDaFichaQa } = await import("../../webapp-supergestor-automacoes-local-25-11/src/relatorios-para-mesa-qa.mjs");
  const pasta = await mkdtemp(join(tmpdir(), "relatorios-google-mesa-qa-"));
  try {
    const rodadas = await demonstrarCarteiraGoogle(join(pasta, "carteira.sqlite"), "2027-02-01");
    const servico = await abrirServico();
    const vinculo = { ...await servico.abrir(anunciante), fonte: "teste_local" };
    assert.deepEqual(await servico.lerRelatorios(vinculo), { estado: "ok", itens: [] });
    assert.match(await renderizarFicha(anunciante), /Os relatórios aparecem aqui após a coleta desta conta/);
    let payload;
    function rpc(nome, args) {
      payload = args;
      return gravarComPapelDeServidor(nome, args);
    }
    const entrada = { vinculo, rodada: rodadas.at(-1), rpc };
    await assert.rejects(gravarRelatoriosDaFichaQa({ ...entrada, rodada: { ...entrada.rodada, managerId: "9999999999" } }),
      /ficha_google_qa_invalida/);
    assert.equal(await gravarRelatoriosDaFichaQa(entrada), 2);
    assert.equal(await gravarRelatoriosDaFichaQa(entrada), 0);
    const espera = rodadas.at(-1).rascunhos.filter(r => r.conta.businessId === anunciante);
    const r = await servico.lerRelatorios(vinculo);
    assert.deepEqual(r.itens.map(i => i.cadencia).sort(), ["mensal", "semanal"]);
    assert.ok(r.itens.every(i => i.ficticio && espera.some(x => x.texto === i.texto)));
    const html = await renderizarFicha(anunciante);
    assert.match(html, /<h1>Cliente de teste<\/h1>/);
    assert.match(html, /Copiar · Semanal · Dados fictícios.*Copiar · Mensal · Dados fictícios/s);
    for (const { desde, ate, texto } of r.itens) {
      const formato = data => data.split("-").reverse().join("/");
      assert.ok(html.includes(`${formato(desde)} a ${formato(ate)}`));
      assert.ok(html.includes(renderToStaticMarkup(texto)));
    }
    assert.equal((await rpc("gravar_relatorios_google_mesa_qa", { ...payload, p_fonte: "google_ads_api" })).error?.message, "vinculo_google_nao_confirmado");
    assert.equal((await rpc("gravar_relatorios_google_mesa_qa", { ...payload, p_customer: "9999999902" })).error?.message, "vinculo_google_nao_confirmado");
    assert.deepEqual(await (await abrirServico(outroGestor)).lerRelatorios(vinculo), { estado: "ok", itens: [] });
    await assert.rejects(renderizarFicha(anunciante), /ficha_google_nao_encontrada/);
    assert.deepEqual(await (await abrirServico()).lerRelatorios({ ...vinculo, businessId: outroAnunciante }), { estado: "ok", itens: [] });
    await banco.exec("set role authenticated");
    try {
      await assert.rejects(banco.exec("select public.gravar_relatorios_google_mesa_qa(null, null, null, null, null)"), /permission denied/);
    } finally { await banco.exec("reset role"); }
  } finally { await rm(pasta, { recursive: true, force: true }); }
});

test("ensaio pontual confere os dois recortes na sessão do gestor e recusa divergência", async () => {
  const { executarAceiteGoogleQa } = await import("../../webapp-supergestor-automacoes-local-25-11/src/aceite-google-mesa-qa.mjs");
  const confirmacao = { projeto: "zskpijnqgkqwxksqmzmf", agenciaId: agencia, businessId: anunciante,
    titularId: titular, gestorId: gestor, mccId: mcc, customerId: customer, referenciaAutorizacao: "autorização fictícia" };
  const periodo = (nome, desde, ate, custo_micros) => ({
    nome, desde, ate,
    total_conta: { impressoes: "300", cliques: "20", custo_micros, conversoes: "0", todas_conversoes: "0" },
    detalhamento: [{ campanha_id: "123", dia: desde, moeda: "BRL", impressoes: "300", cliques: "20", custo_micros, conversoes: "0" }],
    por_acao: [],
    conferencias: Object.fromEntries(["impressoes", "cliques", "custo_micros", "conversoes", "conversoes_por_acao",
      "todas_conversoes_por_acao", "moeda", "campanhas_no_inventario", "dias_unicos_por_campanha"].map(k => [k, true])),
  });
  const prova = {
    fonte: "teste_local", coletado_em: "2027-02-02T15:00:00Z",
    conta: { id: customer, moeda: "BRL", fuso: "America/Sao_Paulo", teste: true, manager: false },
    hierarquia: { manager_id: mcc, contas: [{ customer_id: customer, nivel: 1, manager: false, status: "ENABLED" }] },
    periodos: [
      periodo("semanal", "2027-01-25", "2027-01-31", "10000000"),
      periodo("semanal_anterior", "2027-01-18", "2027-01-24", "9000000"),
      periodo("mensal", "2027-01-01", "2027-01-31", "30000000"),
      periodo("mensal_anterior", "2026-12-01", "2026-12-31", "25000000"),
    ],
  };
  const entrada = {
    confirmacao,
    async relerVinculo(id) {
      const ficha = await (await abrirServico()).abrir(id);
      const { rows: [registro] } = await banco.query(
        "select agency_id,owner_profile_id,vinculado_por,referencia_autorizacao,fonte_relatorios from mesa_google_qa_interno.vinculos where business_id=$1",
        [id],
      );
      return { ...ficha, agenciaId: registro.agency_id, titularId: registro.owner_profile_id,
        gestorId: registro.vinculado_por, referenciaAutorizacao: registro.referencia_autorizacao, fonte: registro.fonte_relatorios };
    },
    carregarProva: async () => prova,
    rpc: gravarComPapelDeServidor,
    lerComoGestor: async ficha => (await abrirServico()).lerRelatorios(ficha),
    lerSemAtribuicao: async id => (await abrirServico(outroGestor)).abrir(id),
  };
  assert.deepEqual(await executarAceiteGoogleQa(entrada), { estado: "conferido", novos: 2, conferidos: 2, envios: false });
  assert.deepEqual(await executarAceiteGoogleQa(entrada), { estado: "conferido", novos: 0, conferidos: 2, envios: false });
  await assert.rejects(executarAceiteGoogleQa({ ...entrada, lerComoGestor: async ficha => {
    const r = await entrada.lerComoGestor(ficha);
    return { ...r, itens: r.itens.map(i => ({ ...i, texto: "conteúdo divergente" })) };
  } }), /relatorios_da_ficha_divergentes/);
});

test("validade, revogação, papel real e acesso direto continuam com bloqueios no banco", async () => {
  const servico = await abrirServico();
  await banco.query("update public.agency_enrollment_qa set expires_at=now() where agency_business_id=$1", [agencia]);
  assert.equal((await servico.abrir(anunciante, true)).estado, "negado");
  await banco.query("update public.agency_enrollment_qa set expires_at=now()+interval '1 day' where agency_business_id=$1", [agencia]);
  await banco.query("update auth.users set raw_app_meta_data='{}' where id=$1", [gestor]);
  assert.equal((await servico.abrir(anunciante, true)).estado, "negado");
  await banco.query("update auth.users set raw_app_meta_data='{\"papel\":\"operador\"}' where id=$1", [gestor]);
  await banco.query("update mesa_google_qa_interno.vinculos set revogado_em=now() where business_id=$1", [anunciante]);
  assert.deepEqual(await servico.abrir(anunciante, true), { businessId: anunciante, nome: "Cliente de teste", estado: "pendente" });
  assert.deepEqual(await servico.lerRelatorios({ businessId: anunciante, estado: "vinculado", mccId: mcc, customerId: customer }),
    { estado: "ok", itens: [] });
  await banco.exec("set role authenticated");
  try {
    await assert.rejects(banco.exec("select * from mesa_google_qa_interno.vinculos"), /permission denied/);
  } finally { await banco.exec("reset role"); }
  await banco.exec("set role anon");
  try {
    await assert.rejects(banco.exec("select * from public.listar_fichas_google_mesa_qa()"), /permission denied/);
  } finally { await banco.exec("reset role"); }
});
