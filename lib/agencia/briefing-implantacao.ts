import { ORDEM, PERGUNTAS } from "../../app/(fluxo)/onboarding/perguntas.ts";
import type { ClienteParaEntrada } from "./entrada-em-lote.ts";
import type { PlataformaDaImplantacao } from "./implantacao.ts";

const ROTULOS: Record<string, string> = {
  praca: "Área em que o cliente atende ou entrega",
  descricao: "O que o cliente vende",
  publico: "Quem costuma comprar",
  motivo: "O que leva o público a procurar a empresa",
  resultado: "O que o comprador recebe",
  diferencial: "Por que escolhem esse cliente",
  prova: "Materiais, exemplos ou depoimentos disponíveis",
};

export const CAMPOS_DO_NEGOCIO = ORDEM.filter(id => Object.hasOwn(ROTULOS, id)).map(id => {
  const pergunta = PERGUNTAS.find(item => item.id === id);
  return { id, rotulo: ROTULOS[id]!, exemplo: pergunta?.fallbackPlaceholder, obrigatorio: id === "descricao" || id === "praca",
    minimo: id === "descricao" ? pergunta?.minimo?.tamanho ?? 1 : 1 };
});

type CampoDeAcesso = { id: string; rotulo: string; exemplo: string; tipo?: "email"; autocomplete?: string };

const CAMPOS_COMUNS: CampoDeAcesso[] = [
  { id: "responsavelNome", rotulo: "Nome de quem pode liberar os acessos", exemplo: "Nome do administrador da conta", autocomplete: "off" },
  { id: "responsavelEmail", rotulo: "E-mail profissional de quem pode liberar os acessos", exemplo: "nome@empresa.com.br", tipo: "email", autocomplete: "off" },
  { id: "destino", rotulo: "Para onde devem ir os contatos?", exemplo: "WhatsApp comercial, Instagram ou página do site" },
  { id: "verba", rotulo: "Verba de mídia estimada", exemplo: "Ex.: R$ 1.500/mês no Meta e R$ 1.000/mês no Google" },
];

const ID_DA_CONTA = { meta: "metaConta", google: "googleConta" } as const;

const CAMPOS_POR_PLATAFORMA = {
  meta: [
    { id: "metaSituacao", rotulo: "Meta · quem controla os ativos?", exemplo: "A agência, o cliente ou outra pessoa?" },
    { id: "metaPortfolio", rotulo: "Meta · ID do portfólio empresarial", exemplo: "Opcional" },
    { id: ID_DA_CONTA.meta, rotulo: "Meta · ID da conta de anúncios", exemplo: "Opcional" },
    { id: "metaPagina", rotulo: "Meta · link da Página do Facebook", exemplo: "Opcional" },
    { id: "metaPixel", rotulo: "Meta · ID do pixel ou conjunto de dados", exemplo: "Se já existir" },
  ],
  google: [
    { id: "googleSituacao", rotulo: "Google · quem controla os ativos?", exemplo: "A agência, o cliente ou outra pessoa?" },
    { id: ID_DA_CONTA.google, rotulo: "Google Ads · ID da conta", exemplo: "Opcional" },
    { id: "googleTag", rotulo: "Google · IDs do GA4 e do Tag Manager", exemplo: "Se já existirem" },
  ],
};

export function camposDeAcesso(plataformas: readonly PlataformaDaImplantacao[]): CampoDeAcesso[] {
  return [...CAMPOS_COMUNS, ...plataformas.flatMap(plataforma => CAMPOS_POR_PLATAFORMA[plataforma])];
}

export function acessosInformadosNaEntrada({ canal, contaId }: Pick<ClienteParaEntrada, "canal" | "contaId">,
  plataformas: readonly PlataformaDaImplantacao[]): Record<string, string> {
  const id = contaId.trim();
  if (!id || canal === "a_confirmar" || !plataformas.includes(canal)) return {};
  return { [ID_DA_CONTA[canal]]: id };
}

export function briefingTemMinimo(negocio: Record<string, string>) {
  return CAMPOS_DO_NEGOCIO.every(campo => !campo.obrigatorio || (negocio[campo.id]?.trim().length ?? 0) >= campo.minimo);
}
