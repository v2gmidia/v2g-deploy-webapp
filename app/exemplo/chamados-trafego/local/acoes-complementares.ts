import { createHash } from "node:crypto";
import type { CartaoSugerido } from "../contrato-local";

const normalizar = (texto: string) => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const regras = [
  {
    id: "teste-de-preco-nos-anuncios",
    titulo: "Preparar o teste de anúncios com e sem faixa de preço",
    acao: "Planejar na mídia o teste entre anúncios sem preço e anúncios com a faixa de preço dos modelos. Acompanhar a continuidade das conversas iniciadas.",
    sinal: /\b(?:test(?:e|ar|es|ando)|comparar)\b.{0,55}\b(?:criativos?|anuncios?|veiculacao)\b|\b(?:criativos?|anuncios?|variacao)\b.{0,120}\b(?:test(?:e|ar|es|ando)|comparar)\b/,
    contexto: [/\b(?:sem|nao (?:mostra\w*|fala\w*|fale)|tira\w*)\b.{0,35}\b(?:preco|valor)\b/, /\b(?:valor|preco)\s+mais\s+(?:barato|baixo|caro|alto)\b|\bfaixa de preco\b|\bde tanto a tanto\b/],
  },
  {
    id: "conferencia-de-preco-veiculado",
    titulo: "Verificar preços dos anúncios em veiculação",
    acao: "Conferir os preços dos anúncios ativos com a tabela vigente e identificar peças com valor desatualizado antes de qualquer ajuste de veiculação.",
    sinal: /\b(?:rodando|veiculando|ativo)\b.{0,100}\banuncio\b.{0,65}\bpreco\b.{0,35}\b(?:anterior|antigo|desatualizado)\b|\banuncio\b.{0,60}\bpreco\b.{0,35}\b(?:anterior|antigo|desatualizado)\b/,
    contexto: [/\b(?:mudanca|alteracao|atualizacao|ajuste)\b.{0,30}\b(?:de )?(?:preco|valor)\b/],
  },
];

// Os cartões são propostas para revisar na Mesa. As falas nunca saem no texto do cartão.
export function sugerirAcoesComplementares(texto: string, anunciante: { id: string; nome: string }): CartaoSugerido[] {
  let horario = "";
  const falas = texto.split(/\r\n?|\n/u).flatMap(linha => {
    const timecode = linha.match(/^\s*(\d{1,2}:[0-5]\d:[0-5]\d)\s*(?:[-–—]\s*)?(.*)$/u);
    if (timecode?.[1]) horario = timecode[1].padStart(8, "0");
    const fala = (timecode?.[2] ?? linha).trim();
    return fala ? [{ frase: normalizar(fala), horario }] : [];
  });
  const transcricao = createHash("sha256").update(texto.replace(/\r\n?/g, "\n").trim()).digest("hex");
  return regras.flatMap(regra => {
    const inicio = falas.findIndex((fala, i) => {
      if (!regra.sinal.test(fala.frase)) return false;
      const contexto = falas.slice(Math.max(0, i - 14), i + 15).map(f => f.frase).join(" ");
      return regra.contexto.every(expressao => expressao.test(contexto));
    });
    if (inicio === -1) return [];
    const horarioDaFala = falas[inicio]?.horario;
    return [{
      id: createHash("sha256").update(JSON.stringify([transcricao, anunciante.id, regra.id])).digest("hex").slice(0, 16),
      anunciante: anunciante.nome, titulo: regra.titulo, acao: regra.acao, detalhes: [],
      responsavel: "A definir", status: "A fazer", prazo: null, horarios: horarioDaFala ? [horarioDaFala] : [],
      confirmarConta: false, possivelDuplicidade: false,
    }];
  });
}
