export type Visao = "gestor" | "agencia";
export type Status = "A fazer" | "Em andamento" | "Aguardando informação" | "Concluído";
export type Fonte = "whatsapp" | "meet";
export const statusEditaveis: Status[] = ["A fazer", "Em andamento", "Aguardando informação", "Concluído"];
export type CartaoManual = {
  id: string; titulo: string; descricao: string; prazo: string | null; responsavel: string;
  status: Status; revisao: number; atualizacao: string | null;
  anunciante?: string;
  concluidoEm?: string | null;
  origem?: { fonte: Fonte; trecho: string }; evidencia?: string | null;
  conclusoesAnteriores?: { quando: string | null; atualizacao: string | null; evidencia: string }[];
};
export const limiteTranscricao = 1_000_000;
export type CartaoSugerido = {
  id: string; anunciante: string; titulo: string; acao: string; detalhes: string[];
  responsavel: string; status: Exclude<Status, "Concluído">; prazo: string | null;
  horarios: string[]; confirmarConta: boolean; possivelDuplicidade: boolean;
};
export type LoteDeCartoes = { id: string; sugestoes: CartaoSugerido[]; trechosAmbiguos: number };
export type Colagem = { fonte: Fonte; texto: string };
export type Proposta = { tipo: string; titulo: string; acao: string; trecho: string };
export type Rascunho = { tipo: string; autoria: string; texto: string; envio: false };
export type Aviso = { id: string; tipo: string };
export type Chamado = {
  id: string; titulo: string; anunciante: string; status: Status; resultado: string | null;
  abertura: string; revisao: number; retornoEm: string | null; proximoPasso: string | null;
  cartoes: { id: string; acao: string; status: Status }[]; rascunhos: Rascunho[];
  avisos?: Aviso[]; origem?: { fonte: Fonte; trecho: string }; evidencia?: string | null;
};
export type Atualizacao = { status: Exclude<Status, "A fazer">; proximoPasso?: string; retornoEm?: string; resultado?: string; evidencia?: string };

export const exemploColagem = "Os contatos da campanha de tráfego pago estão vindo de outros estados. Também precisamos criar um vídeo novo.";
export const diasDoEnsaio = { abertura: "2026-12-14", revisao: "2026-12-16", retornoPadrao: "2026-12-18" };
export const espaco = (valor: unknown) => typeof valor === "string" && /^[a-z0-9-]{1,40}$/.test(valor) ? valor : "local";
