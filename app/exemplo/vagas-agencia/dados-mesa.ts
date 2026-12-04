import type { RegistroDaImplantacao } from "@/lib/agencia/implantacao";
import { codigoDaReuniao, conciliarEventosDaMesa, TITULO_AGENDA_DA_MESA } from "@/lib/agencia/eventos-da-mesa";

const gestorId = "gestor-demo";
const registro: RegistroDaImplantacao = {
  clienteId: 1,
  agenciaId: "agencia-demo",
  agencia: "Agência de exemplo",
  anunciante: "Café da Praça",
  plataformas: ["meta", "google"],
  gestorId,
  reuniao: null,
  briefing: {
    concluido: true,
    negocio: {
      descricao: "Cafés especiais, brunch e kits para presente.",
      praca: "Niterói e São Gonçalo (RJ)",
      publico: "Moradores da região e empresas que compram presentes corporativos.",
      motivo: "Procuram um lugar para tomar café ou um presente de última hora.",
      resultado: "Café servido na loja e kits com retirada agendada.",
      diferencial: "Torra local em pequenos lotes.",
      prova: "Fotos da loja e dos kits disponíveis com a agência.",
    },
    acessos: {
      responsavelNome: "Patrícia (agência)",
      responsavelEmail: "patricia@example.invalid",
      destino: "WhatsApp da cafeteria",
      verba: "R$ 1.500/mês",
      metaConta: "000111222333444",
      metaSituacao: "Agência",
      metaPortfolio: "000111222333555",
      metaPagina: "Café da Praça",
      googleConta: "000-111-2222",
      googleSituacao: "Anunciante",
    },
  },
};

export function dadosDaMesa(hoje: string) {
  const amanha = new Date(`${hoje}T00:00Z`);
  amanha.setUTCDate(amanha.getUTCDate() + 1);
  const semRespostas = { concluido: true, negocio: {}, acessos: {} };
  return {
    gestorId,
    registrosIniciais: [
      { ...registro, reuniao: `${hoje}T14:00` },
      { ...registro, clienteId: 2, anunciante: "Clínica Horizonte", plataformas: ["meta"], reuniao: `${hoje}T10:00`,
        briefing: semRespostas, reuniaoConcluida: true },
      { ...registro, clienteId: 3, anunciante: "Casa Botânica", plataformas: ["google"], reuniao: `${hoje}T16:00`, briefing: semRespostas },
      { ...registro, clienteId: 4, anunciante: "Padaria Aurora", plataformas: ["meta"], reuniao: `${amanha.toISOString().slice(0, 10)}T11:00`,
        briefing: semRespostas },
    ] satisfies RegistroDaImplantacao[],
    fichas: {
      [registro.clienteId]: {
        nomeLegal: "Café Fictício Ltda.", cidade: "Niterói", uf: "RJ", atividade: "Cafeteria", atividadeOutra: "",
        site: "https://cafedapraca.example.invalid/", instagram: "https://www.instagram.com/v2g_previa_ficticia/",
      },
    },
  };
}

export function dadosDoEnsaioDaAgenda(hoje: string) {
  const clientes = [
    { id: "81d80f1f-1ce9-4c2d-8bbe-411106010001", nome: "Café da Praça", inicio: "14:00", fim: "14:25" },
    { id: "81d80f1f-1ce9-4c2d-8bbe-411106010002", nome: "Casa Botânica", inicio: "16:00", fim: "16:25" },
  ];
  const emailVerificado = "agencia.qa@example.invalid";
  const { reservas } = conciliarEventosDaMesa(clientes.map(c => ({
    id: `evento-qa-${c.id}`, etag: "qa-v1", status: "confirmed", resumo: `${TITULO_AGENDA_DA_MESA} (QA ${c.nome})`,
    descricao: `<b>Código da reunião V2G</b>: ${codigoDaReuniao(c.id)}`, participantes: [emailVerificado],
    inicio: `${hoje}T${c.inicio}:00-03:00`, fim: `${hoje}T${c.fim}:00-03:00`, htmlLink: null,
  })), clientes.map(c => ({ clienteId: c.id, emailVerificado })));
  const [cafe, casa] = clientes;
  return {
    gestorId: "gestor-ensaio", hojeInicial: hoje,
    registros: clientes.map(c => ({ ...registro, clienteId: c.id, anunciante: c.nome, gestorId: "gestor-ensaio",
      briefing: c === cafe ? registro.briefing : { concluido: true, negocio: { descricao: "Plantas e arranjos sob encomenda." }, acessos: {} },
      reuniao: reservas.get(c.id)?.horario ?? null })),
    fichas: { [cafe!.id]: dadosDaMesa(hoje).fichas[1]!, [casa!.id]: {
      nomeLegal: "Casa Botânica de Exemplo", cidade: "Niterói", uf: "RJ", atividade: "Floricultura", atividadeOutra: "", site: "", instagram: "",
    } },
  };
}
