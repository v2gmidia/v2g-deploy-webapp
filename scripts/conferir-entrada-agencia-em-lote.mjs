import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ambienteTs } from "./test-utils/ts-isolado.mjs";

const { interpretarClientesColados, pendenciasDoCliente, resumoDaEntrada } = ambienteTs().load("lib/agencia/entrada-em-lote.ts");
const { ocupacoesDaVagaSaoValidas, ocupanteDaVagaEm, planejarTrocaDeOcupante } = ambienteTs().load("lib/agencia/ocupacoes.ts");
const { normalizarDocumentoAnunciante } = ambienteTs().load("lib/agencia/documento-anunciante.ts");
const { selecionarGestorDaAgencia, vagasReservadas, prepararEmailDeImplantacao, estadoDaImplantacao } = ambienteTs().load("lib/agencia/implantacao.ts");
const { acessosInformadosNaEntrada, briefingTemMinimo, camposDeAcesso, CAMPOS_DO_NEGOCIO } = ambienteTs().load("lib/agencia/briefing-implantacao.ts");
const { hojeNaAgenda, reunioesDaMesa, registrarConclusaoDaReuniao } = ambienteTs().load("lib/agencia/agenda-da-mesa.ts");
const { codigoDaReuniao, conciliarEventosDaMesa } = ambienteTs().load("lib/agencia/eventos-da-mesa.ts");
const { validarFichaAnunciante, normalizarSite, normalizarInstagram, UFS_DA_FICHA } = ambienteTs({
  ports: { "./municipios-ibge.json": { default: JSON.parse(readFileSync(new URL("../lib/agencia/municipios-ibge.json", import.meta.url), "utf8")) } },
}).load("lib/agencia/ficha-anunciante.ts");

test("ficha local exige CPF numérico ou CNPJ com dígitos verificadores corretos", () => {
  assert.equal(normalizarDocumentoAnunciante("cpf", "00000000191"), "00000000191");
  assert.equal(normalizarDocumentoAnunciante("cnpj", "11222333000181"), "11222333000181");
  assert.equal(normalizarDocumentoAnunciante("cnpj", "11222333000180"), null);
  assert.equal(normalizarDocumentoAnunciante("cnpj", "12.abc.345/01de-35"), "12ABC34501DE35");
  assert.equal(normalizarDocumentoAnunciante("cnpj", "12!ABC34501DE35"), null);
  assert.equal(normalizarDocumentoAnunciante("cpf", "12.ABC.345/01DE-35"), null);
  assert.equal(normalizarDocumentoAnunciante("cnpj", "00000000000000"), null);
});

test("colagem preserva nomes avulsos, acentos, aspas, quebras citadas e zeros em CSV, TSV e ponto e vírgula", () => {
  assert.equal(interpretarClientesColados("Café da Praça, equipe").clientes[0].nome, "Café da Praça, equipe");
  for (const separador of [",", "\t", ";"]) {
    const dados = [
      ["Cliente", "Plataforma", "ID da conta", "Documento"].join(separador),
      [`"Café${separador} da ""Praça"""`, "Meta", "000123", "00000000191"].join(separador),
      ['"Estúdio\nIpê"', "Google Ads", "000456", "12.abc.345/01de-35"].join(separador),
    ];
    const resultado = interpretarClientesColados("\uFEFF\r\n" + dados.join("\r\n") + "\r\n");
    assert.deepEqual(JSON.parse(JSON.stringify(resultado.clientes)), [
      { nome: `Café${separador} da "Praça"`, canal: "meta", contaId: "000123", documento: "00000000191" },
      { nome: "Estúdio\nIpê", canal: "google", contaId: "000456", documento: "12.abc.345/01de-35" },
    ]);
    assert.equal(resultado.linhasIgnoradas, 3);
    assert.equal(resultado.linhasComErro, undefined);
  }
});

test("prévia de 20 clientes mantém duplicata visível e sinaliza documento inválido e aspas quebradas", () => {
  const nomes = Array.from({ length: 20 }, (_, indice) => indice === 19 ? "Clínica 1" : `Clínica ${indice + 1}`);
  const resultado = interpretarClientesColados(["Cliente;Plataforma;ID da conta;CPF/CNPJ", ...nomes.map((nome, indice) =>
    `${nome};Google Ads;${String(indice + 1).padStart(6, "0")};${indice === 9 ? "00000000192" : ""}`)].join("\n"));
  assert.equal(resultado.clientes.length, 20);
  assert.equal(resultado.clientes[19].contaId, "000020");
  assert.match(pendenciasDoCliente(resultado.clientes[19], nomes).join(" "), /mesmo nome/);
  assert.match(pendenciasDoCliente(resultado.clientes[9], nomes).join(" "), /Confira o CPF ou CNPJ/);
  const invalido = interpretarClientesColados('Cliente;Plataforma;ID da conta\n"Café;Meta;000123');
  assert.equal(invalido.linhasComErro?.[0], 2);
});

const rascunho = { nomeLegal: "Café Fictício", tipoDocumento: "cnpj", documento: "11222333000181",
  uf: "RJ", cidade: "niteroi", atividade: "cafeteria", atividadeOutra: "", site: "cafe.example.com.br", instagram: "" };

const gestores = [
  { id: "caua", nome: "Cauã", email: "caua@example.invalid", ativo: true },
  { id: "outro", nome: "Outro gestor fictício", email: "gestor@example.invalid", ativo: true },
];

test("cada agência permanece com o mesmo gestor e duas carteiras de 25 cabem juntas", () => {
  const atrib = [{ agenciaId: "nota", gestorId: "caua", clientes: 25 }];
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "vbr", clientesDaAgencia: 25, gestores, atribuicoes: atrib }).id, "caua");
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "vbr", clientesDaAgencia: 26, gestores, atribuicoes: atrib }).id, "outro");
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "nota", clientesDaAgencia: 30, gestores: [...gestores].reverse(), atribuicoes: atrib }).id, "caua");
  const doisGrupos = [...atrib, { agenciaId: "vbr", gestorId: "caua", clientes: 25 }];
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "nota", clientesDaAgencia: 26, gestores, atribuicoes: doisGrupos }), null);
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "grande", clientesDaAgencia: 51, gestores, atribuicoes: atrib }), null);
  assert.equal(selecionarGestorDaAgencia({ agenciaId: "nota", clientesDaAgencia: 25, gestores: gestores.slice(1), atribuicoes: atrib }), null);
});

test("um cadastro reserva uma vaga, e uma segunda plataforma reserva outra", () => {
  assert.equal(vagasReservadas([1, 2], {}), 2);
  assert.equal(vagasReservadas([1, 2], { 1: ["meta"], 2: ["google"] }), 2);
  assert.equal(vagasReservadas([1, 2], { 1: ["meta", "google"] }), 3);
});

test("agenda do gestor conta o dia de Brasília e só retira uma reunião quando marcada como realizada", () => {
  const hoje = hojeNaAgenda(new Date("2026-12-01T02:30:00Z"));
  assert.equal(hoje, "2026-11-30");
  assert.equal(hojeNaAgenda(new Date("2026-12-01T03:00:00Z")), "2026-12-01");

  const registros = [
    { clienteId: 2, gestorId: "caua", reuniao: `${hoje}T15:00` },
    { clienteId: 1, gestorId: "caua", reuniao: `${hoje}T09:00` },
    { clienteId: 3, gestorId: "caua", reuniao: "2026-12-01T10:00" },
    { clienteId: 4, gestorId: "outro", reuniao: `${hoje}T09:00` },
    { clienteId: 5, gestorId: "caua", reuniao: null },
  ];
  const antes = reunioesDaMesa(registros, "caua", hoje);
  assert.deepEqual(antes.hoje.map(item => item.clienteId), [1, 2]);
  assert.deepEqual(antes.aRealizar.map(item => item.clienteId), [1, 2]);
  assert.deepEqual(antes.outros.map(item => item.clienteId), [3, 5]);

  const atualizados = registrarConclusaoDaReuniao(registros, "caua", 1, true, hoje);
  const depois = reunioesDaMesa(atualizados, "caua", hoje);
  assert.equal(depois.hoje.length, 2);
  assert.deepEqual(depois.aRealizar.map(item => item.clienteId), [2]);
  assert.deepEqual(depois.concluidas.map(item => item.clienteId), [1]);
  assert.deepEqual(registrarConclusaoDaReuniao(atualizados, "caua", 3, true, hoje), atualizados);
  assert.deepEqual(registrarConclusaoDaReuniao(atualizados, "caua", 4, true, hoje), atualizados);
  assert.equal(reunioesDaMesa(registrarConclusaoDaReuniao(atualizados, "caua", 1, false, hoje), "caua", hoje).aRealizar.length, 2);
});

const agenciaDaAgenda = "1f6fe111-08b5-4d3e-aa1f-177158720000";
const titularDaAgenda = "2f6fe111-08b5-4d3e-aa1f-177158720001";
const gestorDaAgenda = "3f6fe111-08b5-4d3e-aa1f-177158720002";
const clientesDaAgenda = [
  { id: "81d80f1f-1ce9-4c2d-8bbe-411106010001", nome: "Café da Praça", hora: "14:00" },
  { id: "81d80f1f-1ce9-4c2d-8bbe-411106010002", nome: "Casa Botânica", hora: "16:00" },
];
const emailDaAgenda = "agencia.qa@example.invalid";

function eventoDaMesa(cliente, dia) {
  return { id: `evento-${cliente.id}`, etag: "v1", status: "confirmed", resumo: `Reunião de acessos V2G (${cliente.nome})`,
    descricao: `<b>Código da reunião V2G</b><br>${codigoDaReuniao(cliente.id)}`, participantes: [emailDaAgenda],
    inicio: `${dia}T${cliente.hora}:00-03:00`, fim: `${dia}T${cliente.hora.slice(0, 2)}:25:00-03:00`, htmlLink: null };
}

test("Google Agenda usa o código da ficha para separar duas reservas com o mesmo e-mail", () => {
  const dia = "2026-12-01";
  const [cafe, casa] = clientesDaAgenda;
  const destinos = clientesDaAgenda.map(c => ({ clienteId: c.id, emailVerificado: emailDaAgenda }));
  const primeiro = eventoDaMesa(cafe, dia);
  const segundo = eventoDaMesa(casa, dia);
  const { reservas } = conciliarEventosDaMesa([segundo, primeiro, primeiro], destinos);
  assert.equal(reservas.get(cafe.id).horario, `${dia}T14:00`);
  assert.equal(reservas.get(cafe.id).eventoId, primeiro.id);
  assert.equal(reservas.get(casa.id).horario, `${dia}T16:00`);
  assert.equal(reservas.size, 2);
  for (const falso of [{ ...primeiro, descricao: "Sem código" }, { ...primeiro, status: "cancelled" },
    { ...primeiro, participantes: ["outraagencia@example.invalid"] }, { ...primeiro, etag: null }]) {
    assert.equal(conciliarEventosDaMesa([falso, segundo], destinos).reservas.size, 1);
  }
  const ambiguo = conciliarEventosDaMesa([primeiro, segundo, { ...primeiro, id: "duplicado" }], destinos);
  assert.ok(ambiguo.emRevisao.has(cafe.id));
  assert.equal(ambiguo.reservas.get(casa.id).horario, `${dia}T16:00`);
  const movido = { ...primeiro, inicio: "2026-12-02T01:45:00Z", fim: "2026-12-02T02:10:00Z" };
  assert.equal(conciliarEventosDaMesa([movido], destinos).reservas.get(cafe.id).horario, `${dia}T22:45`);
});

test("Mesa autenticada lê o calendário do piloto e abre cada briefing com o horário certo", async () => {
  const dia = hojeNaAgenda();
  const eventos = clientesDaAgenda.map(c => {
    const r = eventoDaMesa(c, dia);
    return { id: r.id, etag: r.etag, summary: r.resumo, description: r.descricao, status: r.status,
      attendees: r.participantes.map(email => ({ email })), start: { dateTime: r.inicio }, end: { dateTime: r.fim } };
  });
  const tabelas = {
    manager_accounts: [{ business_id: agenciaDaAgenda, operator_profile_id: gestorDaAgenda }],
    businesses: [{ id: agenciaDaAgenda, profile_id: titularDaAgenda, name: "Agência piloto" },
      ...clientesDaAgenda.map(c => ({ id: c.id, profile_id: titularDaAgenda, name: c.nome }))],
    agency_advertisers: clientesDaAgenda.map(c => ({ agency_business_id: agenciaDaAgenda, advertiser_business_id: c.id,
      owner_profile_id: titularDaAgenda, advertiser_name: c.nome, legacy_shared_business: false, revoked_at: null })),
    ad_accounts: [],
    manager_access_meeting_completions: [],
  };
  let acessosGoogle = 0;
  let operador = gestorDaAgenda;
  let falhaNaAtribuicao = false;
  let gravacoes = 0;
  const ambiente = ambienteTs({
    env: { V2G_AGENDA_MESA_OPERADOR_ID: gestorDaAgenda, V2G_AGENDA_MESA_CALENDAR_ID: "agenda-piloto",
      V2G_AGENDA_MESA_CLIENT_ID: "cliente-mesa", V2G_AGENDA_MESA_CLIENT_SECRET: "segredo-mesa",
      V2G_AGENDA_MESA_REFRESH_TOKEN: "teste-mesa", GOOGLE_CALENDAR_ID: "agenda-legada", GOOGLE_CALENDAR_CLIENT_ID: "cliente-legado",
      GOOGLE_CALENDAR_CLIENT_SECRET: "segredo-legado", V2G_AGENDA_MESA_BOOKING_URL: "https://calendar.google.com/calendar/appointments/schedules/qa" },
    ports: {
      "next/cache": { revalidatePath: () => {} },
      "@/lib/supabase/server": { createClient: async () => ({ auth: { getUser: async () => ({ data: {
        user: { id: operador, app_metadata: { papel: "operador" } },
      } }) } }) },
      "@/lib/contratacao/acesso": { temAcessoWebApp: async () => true },
      "@/lib/supabase/admin": { createAdminClient: () => ({
        rpc: async (operacao, args) => {
          assert.equal(operacao, "set_manager_access_meeting_completion");
          assert.equal(args.p_operator, gestorDaAgenda);
          assert.equal(args.p_agency, agenciaDaAgenda);
          gravacoes++;
          const linhas = tabelas.manager_access_meeting_completions;
          const indice = linhas.findIndex(linha => linha.reservation_key === args.p_reservation_key);
          if (args.p_completed && indice < 0) {
            linhas.push({ reservation_key: args.p_reservation_key, operator_profile_id: args.p_operator });
          } else if (!args.p_completed && indice >= 0) linhas.splice(indice, 1);
          return { data: true };
        },
        auth: { admin: { getUserById: async id => ({ data: { user: { id, email: emailDaAgenda, email_confirmed_at: "confirmado" } } }) } },
        from: tabela => {
          let linhas = tabelas[tabela];
          const consulta = {
            select: () => consulta, order: () => consulta,
            eq: (coluna, valor) => { linhas = linhas.filter(l => l[coluna] === valor); return consulta; },
            in: (coluna, valores) => { linhas = linhas.filter(l => valores.includes(l[coluna])); return consulta; },
            is: (coluna, valor) => consulta.eq(coluna, valor),
            range: (de, ate) => ({ data: linhas.slice(de, ate + 1) }),
            maybeSingle: () => falhaNaAtribuicao ? { error: new Error("consulta indisponível") } : { data: linhas[0] ?? null },
          };
          return consulta;
        },
      }) },
    },
    fetch: async (alvo, init) => {
      const url = new URL(alvo);
      if (url.hostname === "oauth2.googleapis.com") {
        assert.equal(init.body.get("client_id"), "cliente-mesa");
        assert.equal(init.body.get("client_secret"), "segredo-mesa");
        assert.equal(init.body.get("refresh_token"), "teste-mesa");
        return Response.json({ access_token: "ficticio" });
      }
      assert.equal(init.method, "GET");
      assert.equal(url.pathname, "/calendar/v3/calendars/agenda-piloto/events");
      acessosGoogle++;
      return Response.json({ items: [...eventos].reverse() });
    },
  });
  const { agendamentoDoAnunciante, carregarAgendaDoGestor } = ambiente.load("lib/agencia/agenda-da-mesa-servidor.ts");
  const { salvarConclusaoDaReuniao } = ambiente.load("app/(supergestor)/supergestor/reunioes/actions.ts");

  const mesa = await carregarAgendaDoGestor();
  assert.equal(mesa.status, "disponivel");
  const { hoje } = reunioesDaMesa(mesa.registros, gestorDaAgenda, dia);
  assert.equal(hoje.length, 2);
  assert.equal(hoje[0].anunciante, "Café da Praça");
  assert.equal(hoje[0].reuniao, `${dia}T14:00`);
  assert.equal(hoje[1].anunciante, "Casa Botânica");
  assert.equal(hoje[1].reuniao, `${dia}T16:00`);
  operador = titularDaAgenda;
  assert.equal((await carregarAgendaDoGestor()).status, "negado");
  assert.equal(acessosGoogle, 1);

  const [cafe] = clientesDaAgenda;
  assert.equal((await agendamentoDoAnunciante(agenciaDaAgenda, cafe.id, emailDaAgenda)).status, "confirmado");
  falhaNaAtribuicao = true;
  const indisponivel = await agendamentoDoAnunciante(agenciaDaAgenda, cafe.id, emailDaAgenda);
  assert.equal(indisponivel.status, "indisponivel");
  assert.equal(indisponivel.url, undefined);
  falhaNaAtribuicao = false;
  tabelas.manager_accounts.length = 0;
  const aguardando = await agendamentoDoAnunciante(agenciaDaAgenda, cafe.id, emailDaAgenda);
  assert.equal(aguardando.status, "aguardando_gestor");
  assert.equal(aguardando.url, undefined);
  assert.equal(acessosGoogle, 2);

  tabelas.manager_accounts.push({ business_id: agenciaDaAgenda, operator_profile_id: gestorDaAgenda });
  const chave = mesa.chavesDeReserva[cafe.id];
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, true)).ok, undefined);
  assert.equal(gravacoes, 0);
  operador = gestorDaAgenda;

  assert.equal(reunioesDaMesa(mesa.registros, gestorDaAgenda, dia).aRealizar.length, 2);
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, true)).ok, true);
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, true)).ok, true);
  assert.equal(tabelas.manager_access_meeting_completions.length, 1);
  const atual = await carregarAgendaDoGestor();
  const contagem = reunioesDaMesa(atual.registros, gestorDaAgenda, dia);
  assert.equal(contagem.hoje.length, 2);
  assert.equal(contagem.aRealizar.length, 1);
  assert.equal(contagem.concluidas[0].clienteId, cafe.id);

  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, false)).ok, true);
  assert.equal(tabelas.manager_access_meeting_completions.length, 0);
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, true)).ok, true);
  eventos[0].start.dateTime = `${dia}T14:15:00-03:00`;
  eventos[0].end.dateTime = `${dia}T14:40:00-03:00`;
  const remarcada = await carregarAgendaDoGestor();
  assert.notEqual(remarcada.chavesDeReserva[cafe.id], chave);
  assert.equal(reunioesDaMesa(remarcada.registros, gestorDaAgenda, dia).aRealizar.length, 2);
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, chave, true)).ok, undefined);
  eventos[0].status = "cancelled";
  const cancelada = await carregarAgendaDoGestor();
  assert.equal(reunioesDaMesa(cancelada.registros, gestorDaAgenda, dia).hoje.length, 1);
  assert.equal((await salvarConclusaoDaReuniao(cafe.id, remarcada.chavesDeReserva[cafe.id], true)).ok, undefined);
  assert.equal(gravacoes, 4);
});

test("apenas uma credencial dedicada da Mesa deixa a agenda indisponível", () => {
  const env = {
    V2G_AGENDA_MESA_CALENDAR_ID: "agenda-piloto", V2G_AGENDA_MESA_REFRESH_TOKEN: "teste-mesa",
    GOOGLE_CALENDAR_CLIENT_ID: "cliente-legado", GOOGLE_CALENDAR_CLIENT_SECRET: "segredo-legado",
    GOOGLE_CALENDAR_REFRESH_TOKEN: "teste-legado",
  };
  const legado = ambienteTs({ env }).load("lib/agenda/google.ts");
  const parcial = ambienteTs({ env: { ...env, V2G_AGENDA_MESA_CLIENT_ID: "cliente-mesa" } }).load("lib/agenda/google.ts");
  assert.equal(legado.agendaDaMesaGoogleConfigurada(), true);
  assert.equal(parcial.agendaDaMesaGoogleConfigurada(), false);
});

test("aviso tem destinatário exclusivo, chave estável e acompanha a reunião no mesmo registro", () => {
  const registro = { clienteId: 1, agenciaId: "agencia", agencia: "Agência", anunciante: "Anunciante",
    plataformas: ["meta", "google"], gestorId: "caua", briefing: { negocio: {},
      acessos: { responsavelNome: "Patrícia", responsavelEmail: "patricia@example.invalid" }, concluido: false }, reuniao: null };
  const email = prepararEmailDeImplantacao(registro, gestores[0]);
  assert.equal(email.para, "caua@example.invalid");
  assert.equal(email.chave, "implantacao/agencia/1/registro");
  assert.match(email.texto, /^Plataformas: Meta e Google Ads$/m);
  assert.ok(!email.texto.includes(registro.briefing.acessos.responsavelEmail));
  assert.equal(prepararEmailDeImplantacao(registro, gestores[1]), null);
  assert.equal(estadoDaImplantacao(registro), "Aguardando onboarding da agência");
  assert.equal(estadoDaImplantacao({ ...registro, briefing: { ...registro.briefing, concluido: true } }), "Aguardando agendamento");
});

test("briefing reaproveita identificação e só pede os acessos das plataformas escolhidas", () => {
  for (const id of ["nome", "ramo", "site", "instagram"]) assert.ok(!CAMPOS_DO_NEGOCIO.some(campo => campo.id === id));
  assert.ok(!camposDeAcesso(["meta"]).some(campo => campo.id.startsWith("google")));
  assert.ok(camposDeAcesso(["meta", "google"]).some(campo => campo.id === "googleConta"));
  assert.ok(camposDeAcesso(["meta"]).some(campo => campo.id === "responsavelNome"));
  assert.equal(camposDeAcesso(["meta"]).find(campo => campo.id === "responsavelEmail")?.tipo, "email");
  assert.equal(briefingTemMinimo({ praca: "Niterói" }), false);
  assert.equal(briefingTemMinimo({ praca: "Niterói", descricao: "Vende cafés e lanches no balcão" }), true);
});

test("a colagem preenche o ID no briefing somente para a plataforma identificada e habilitada", () => {
  const { clientes: [meta, google, indefinido] } = interpretarClientesColados(
    "Café da Praça\tMeta\t001123456\nCasa Botânica\tGoogle Ads\t123-456-7890\nPadaria Aurora\t\t7890",
  );
  assert.deepEqual({ ...acessosInformadosNaEntrada(meta, ["meta", "google"]) }, { metaConta: "001123456" });
  assert.deepEqual({ ...acessosInformadosNaEntrada(google, ["meta", "google"]) }, { googleConta: "123-456-7890" });
  assert.deepEqual({ ...acessosInformadosNaEntrada(google, ["meta"]) }, {});
  assert.deepEqual({ ...acessosInformadosNaEntrada(indefinido, ["meta"]) }, {});
  assert.deepEqual({ ...acessosInformadosNaEntrada({ ...meta, contaId: " " }, ["meta"]) }, {});
});

test("Outros exige a descrição e a mantém separada da opção do catálogo", () => {
  assert.ok(validarFichaAnunciante({ ...rascunho, atividade: "Outros" }).erros.atividadeOutra);
  assert.ok(validarFichaAnunciante({ ...rascunho, atividade: "Outros", atividadeOutra: "   " }).erros.atividadeOutra);
  const { ficha } = validarFichaAnunciante({ ...rascunho, atividade: "Outros", atividadeOutra: " Manutenção de drones agrícolas " });
  assert.equal(ficha.atividade, "Outros");
  assert.equal(ficha.atividadeOutra, "Manutenção de drones agrícolas");
  assert.equal(validarFichaAnunciante({ ...ficha, atividade: "Arquitetura" }).ficha.atividadeOutra, "");
});

test("cidade segue a UF e nicho é canonizado sem juntar arquitetura e interiores", () => {
  assert.equal(UFS_DA_FICHA.length, 27);
  assert.equal(validarFichaAnunciante(rascunho).ficha.cidade, "Niterói");
  assert.equal(validarFichaAnunciante(rascunho).ficha.municipioId, 3303302);
  assert.equal(validarFichaAnunciante(rascunho).ficha.atividade, "Cafeteria");
  assert.equal(validarFichaAnunciante({ ...rascunho, atividade: "arquitetura" }).ficha.atividade, "Arquitetura");
  assert.equal(validarFichaAnunciante({ ...rascunho, atividade: "design de interiores" }).ficha.atividade, "Design de interiores");
  assert.ok(validarFichaAnunciante({ ...rascunho, uf: "SP" }).erros.cidade);
  assert.ok(validarFichaAnunciante({ ...rascunho, atividade: "qualquer coisa" }).erros.atividade);
});

test("presença online exige um canal válido e confere todo campo preenchido", () => {
  assert.ok(validarFichaAnunciante({ ...rascunho, site: "" }).erros.site);
  assert.ok(validarFichaAnunciante({ ...rascunho, instagram: "rwrwgwg" }).erros.instagram);
  assert.equal(validarFichaAnunciante({ ...rascunho, site: "", instagram: "@Cafe.Ficticio" }).ficha.instagram,
    "https://www.instagram.com/cafe.ficticio/");
  assert.equal(normalizarSite("http://cafe.example.com.br/menu"), "https://cafe.example.com.br/menu");
  assert.equal(normalizarSite("rwrwgwg"), null);
  assert.equal(normalizarSite("https://instagram.com/perfil"), null);
  assert.equal(normalizarSite("https://site.com@outro.com"), null);
  assert.equal(normalizarInstagram("instagram.com/cafe/?igsh=123"), "https://www.instagram.com/cafe/");
  assert.equal(normalizarInstagram("instagram.com/p/123"), null);
});

test("um cliente e vinte clientes usam o mesmo contrato de entrada", () => {
  assert.equal(interpretarClientesColados("Cliente único").clientes.length, 1);
  const vinte = Array.from({ length: 20 }, (_, i) => `Cliente ${i + 1}`).join("\n");
  assert.equal(interpretarClientesColados(vinte).clientes.length, 20);
  const resumo = resumoDaEntrada(interpretarClientesColados(vinte).clientes, 5);
  assert.equal(resumo.cadastraveis, 20);
  assert.equal(resumo.ocupacoesPropostas, 5);
  assert.equal(resumo.vagasDisponiveisDepois, 0);
  assert.equal(resumo.clientesSemVaga, 15);
});

test("colagem de planilha preserva canal e ID sem inferir desconhecidos", () => {
  const r = interpretarClientesColados("Cliente\tCanal\tID da conta\nLoja A\tMeta\tact_123\nLoja B\tGoogle\t456\nLoja C");
  assert.equal(r.clientes.length, 3);
  assert.equal(r.clientes.map(c => c.canal).join(","), "meta,google,a_confirmar");
  assert.equal(r.clientes[0].contaId, "act_123");
  assert.match(pendenciasDoCliente(r.clientes[2], r.clientes.map(c => c.nome)).join(" "), /ainda não escolhido/);
});

test("pula o cabeçalho da planilha sem descartar um nome digitado sozinho", () => {
  assert.equal(interpretarClientesColados("Empresa").clientes[0].nome, "Empresa");
  assert.equal(interpretarClientesColados("Cliente").clientes[0].nome, "Cliente");
  const resultado = interpretarClientesColados("\nNome do cliente\nPadaria Aurora\nClínica Horizonte");
  assert.equal(resultado.clientes.map(cliente => cliente.nome).join(","), "Padaria Aurora,Clínica Horizonte");
});

test("nomes repetidos são sinalizados e nunca unidos automaticamente", () => {
  const cliente = { nome: "Clínica A", canal: "meta", contaId: "" };
  assert.match(pendenciasDoCliente(cliente, ["Clínica A", "clinica a"]).join(" "), /mesmo nome/);
});

test("troca encerra a ocupação anterior sem simultaneidade", () => {
  const atual = { vagaId: "vaga-1", anuncianteId: "anunciante-a", contaId: "act_1", inicio: "2026-12-01T12:00:00-03:00", fim: null };
  const troca = planejarTrocaDeOcupante(atual, { anuncianteId: "anunciante-b", contaId: "act_2", em: "2026-12-10T09:00:00-03:00" });
  assert.ok(troca);
  assert.equal(ocupacoesDaVagaSaoValidas([troca.encerrada, troca.nova]), true);
  assert.equal(ocupanteDaVagaEm([troca.encerrada, troca.nova], "vaga-1", "2026-12-10T09:00:01-03:00").contaId, "act_2");
});

test("ocupações sobrepostas na mesma vaga são rejeitadas", () => {
  assert.equal(ocupacoesDaVagaSaoValidas([
    { vagaId: "vaga-1", anuncianteId: "a", contaId: "1", inicio: "2026-12-01T00:00:00Z", fim: "2026-12-15T00:00:00Z" },
    { vagaId: "vaga-1", anuncianteId: "b", contaId: "2", inicio: "2026-12-14T00:00:00Z", fim: null },
  ]), false);
});
