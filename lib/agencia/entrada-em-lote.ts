import { parse } from "papaparse";
import { lerDocumentoContratante } from "../contratacao/documento-contratante.ts";

export type CanalDeAnuncio = "meta" | "google" | "a_confirmar";

export type ClienteParaEntrada = {
  nome: string;
  canal: CanalDeAnuncio;
  contaId: string;
  documento?: string;
};

export type ResultadoDaImportacao = {
  clientes: ClienteParaEntrada[];
  linhasIgnoradas: number;
  excedentes: number;
  linhasComErro?: number[];
};

export const LIMITE_DE_CLIENTES = 100;

function canalDaCelula(valor: string): CanalDeAnuncio {
  const normalizado = valor.trim().toLocaleLowerCase("pt-BR");
  if (["meta", "facebook", "instagram"].includes(normalizado)) return "meta";
  if (["google", "google ads", "ads"].includes(normalizado)) return "google";
  return "a_confirmar";
}

const SEPARADOR_DE_NOMES = "\u001f";
const TITULOS_DOCUMENTO = ["documento", "cpf", "cnpj", "cpf/cnpj", "cpf ou cnpj"];

function pareceCabecalho(colunas: string[], temMaisLinhas: boolean): boolean {
  if (!temMaisLinhas) return false;
  const [nome, canal, conta] = colunas.map(nomeComparavel);
  if (colunas.length === 1) return ["cliente", "clientes", "nome", "nome do cliente", "nomes dos clientes"].includes(nome ?? "");
  return ["cliente", "nome", "nome do cliente", "anunciante", "empresa"].includes(nome ?? "")
    && (["canal", "plataforma", "plataforma de anuncios"].includes(canal ?? "")
      || ["conta", "id da conta"].includes(conta ?? "")
      || colunas.slice(1).some(celula => TITULOS_DOCUMENTO.includes(nomeComparavel(celula))));
}

function lerColagem(texto: string) {
  const opcoes = { dynamicTyping: false, skipEmptyLines: false } as const;
  const detectada = parse<string[]>(texto, { ...opcoes, delimitersToGuess: ["\t", ";", ","] });
  if (texto.includes(",")) {
    const csv = detectada.meta.delimiter === "," ? detectada : parse<string[]>(texto, { ...opcoes, delimiter: "," });
    const registros = csv.data.filter(linha => linha.some(celula => celula.trim()));
    if (registros[0] && (pareceCabecalho(registros[0], registros.length > 1)
      || (detectada.meta.delimiter === "," && registros.some(linha => canalDaCelula(linha[1] ?? "") !== "a_confirmar")))) {
      return csv;
    }
  }

  const temTab = texto.includes("\t");
  const temPontoVirgula = texto.includes(";");
  // Colagens sem aspas já podiam misturar linhas simples, tabuladas e com ponto e vírgula.
  if (!texto.includes('"') && temTab && temPontoVirgula) {
    return { data: texto.split(/\r\n|\n|\r/).map(linha => parse<string[]>(linha, {
      ...opcoes, delimiter: linha.includes("\t") ? "\t" : ";",
    }).data[0] ?? []), errors: [] };
  }
  if (detectada.meta.delimiter === "\t" || detectada.meta.delimiter === ";") return detectada;
  const delimiter = temTab ? "\t" : temPontoVirgula ? ";" : SEPARADOR_DE_NOMES;
  return parse<string[]>(texto, { ...opcoes, delimiter });
}

/** Aceita nomes avulsos ou uma planilha com cliente, plataforma, ID e documento. */
export function interpretarClientesColados(texto: string): ResultadoDaImportacao {
  const { data: linhas, errors } = lerColagem(texto.replace(/^\uFEFF/, ""));
  const linhasComErro = [...new Set(errors.flatMap(erro => erro.type === "Quotes" ? [(erro.row ?? 0) + 1] : []))];
  const clientes: ClienteParaEntrada[] = [];
  let linhasIgnoradas = 0;
  let candidatos = 0;

  let viuPrimeiraLinha = false;
  let colunaDocumento = -1;
  let colunaCanal = 1;
  let colunaConta = 2;
  for (const [indice, linha] of linhas.entries()) {
    const colunas = linha.map(celula => celula.trim());
    if (colunas.every(celula => !celula)) { linhasIgnoradas += 1; continue; }
    const eCabecalho = !viuPrimeiraLinha && pareceCabecalho(colunas,
      linhas.slice(indice + 1).some(item => item.some(celula => celula.trim())));
    viuPrimeiraLinha = true;
    if (eCabecalho) {
      colunaDocumento = colunas.findIndex(celula => TITULOS_DOCUMENTO.includes(nomeComparavel(celula)));
      if (colunaDocumento > 0) {
        const titulos = colunas.map(nomeComparavel);
        colunaCanal = titulos.findIndex(titulo => ["canal", "plataforma", "plataforma de anuncios"].includes(titulo));
        colunaConta = titulos.findIndex(titulo => ["conta", "id da conta"].includes(titulo));
      }
      linhasIgnoradas += 1;
      continue;
    }
    candidatos += 1;
    if (clientes.length >= LIMITE_DE_CLIENTES) continue;
    const documento = colunas[colunaDocumento];
    clientes.push({
      nome: (colunas[0] ?? "").slice(0, 200),
      canal: canalDaCelula(colunas[colunaCanal] ?? ""),
      contaId: (colunas[colunaConta] ?? "").slice(0, 200),
      ...(documento ? { documento } : {}),
    });
  }

  return { clientes, linhasIgnoradas, excedentes: Math.max(0, candidatos - clientes.length),
    ...(linhasComErro.length ? { linhasComErro } : {}) };
}

export function nomeComparavel(nome: string): string {
  return nome.trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
}

export function pendenciasDoCliente(cliente: ClienteParaEntrada, nomes: string[]): string[] {
  const pendencias: string[] = [];
  if (cliente.nome.trim().length < 2) pendencias.push("Informe o nome do cliente.");
  const comparavel = nomeComparavel(cliente.nome);
  if (comparavel && nomes.filter(nome => nomeComparavel(nome) === comparavel).length > 1)
    pendencias.push("Há outro cliente com o mesmo nome. Confira antes de continuar.");
  if (documentoDaEntradaInvalido(cliente)) pendencias.push("Confira o CPF ou CNPJ informado.");
  if (cliente.canal === "a_confirmar") pendencias.push("Canal de anúncios ainda não escolhido.");
  if (!cliente.contaId.trim()) pendencias.push("Conta de anúncios será conectada depois.");
  return pendencias;
}

export function documentoDaEntradaInvalido(cliente: ClienteParaEntrada): boolean {
  return Boolean(cliente.documento?.trim() && !lerDocumentoContratante(cliente.documento));
}

export function resumoDaEntrada(clientes: ClienteParaEntrada[], vagasContratadas: number) {
  const cadastraveis = clientes.filter(cliente => cliente.nome.trim().length >= 2).length;
  const vagasValidas = Number.isSafeInteger(vagasContratadas) && vagasContratadas > 0 ? vagasContratadas : 0;
  const ocupacoesPropostas = Math.min(cadastraveis, vagasValidas);
  return {
    cadastraveis,
    ocupacoesPropostas,
    vagasDisponiveisDepois: Math.max(0, vagasValidas - ocupacoesPropostas),
    clientesSemVaga: Math.max(0, cadastraveis - vagasValidas),
  };
}

