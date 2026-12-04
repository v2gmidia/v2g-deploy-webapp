import type { Atualizacao, Aviso, Colagem, Fonte, Proposta, Rascunho, Status, Visao } from "../contrato-local";

type Pessoa = { id: string; papel: Visao };
type Contexto = { anunciante: string; negocioId: string; agenciaId: string; contaId: string; gestorId: string; canal: "meta" | "google" };
type Registro = { id: string; abertura: string; revisao: number; retornoEm: string | null; proximoPasso: string | null; rascunhos: Rascunho[] };
type Quadro = { chamados: Registro[] };
type Projecao = { id: string; titulo: string; anunciante: string; status: Status; resultado: string | null; cartoes: { id: string; acao: string; status: Status }[];
  avisos?: Aviso[]; origem?: { fonte: Fonte; trecho: string }; evidencia?: string | null };
export function criarQuadroLocal(): Quadro;
export function analisarColagem(entrada: Colagem, contexto: Contexto): Proposta[];
export function abrirChamados(quadro: Quadro, entrada: Colagem, contexto: Contexto, publicacao: { dia: string; aprovados: number[]; pessoa: Pessoa }): string[];
export function atualizarChamado(quadro: Quadro, id: string, contexto: Contexto, pessoa: Pessoa, atualizacao: Atualizacao & { dia: string }): void;
export function prepararRetornos(quadro: Quadro, dia: string): unknown[];
export function consultarQuadro(quadro: Quadro, contexto: Contexto, pessoa: Pessoa): Projecao[];
