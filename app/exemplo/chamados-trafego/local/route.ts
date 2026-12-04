import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { espaco, limiteTranscricao, statusEditaveis, type CartaoManual, type Fonte, type LoteDeCartoes, type Status, type Visao } from "../contrato-local";
import { analisarMeet } from "./analisar-meet";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Registro = CartaoManual & { evidencia: string | null };
const estado = globalThis as typeof globalThis & {
  quadrosManuaisDaPrevia?: Map<string, Registro[]>;
  lotesMeetDaPrevia?: Map<string, LoteDeCartoes>;
};
const responder = (dados: object, status = 200) => NextResponse.json(dados, { status, headers: { "Cache-Control": "no-store" } });
const loopback = (url: URL) => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
const local = (request: Request) => process.env.NODE_ENV === "development" && loopback(new URL(request.url));

function origemLocal(request: Request) {
  const origem = request.headers.get("origin");
  if (!origem || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    const url = new URL(request.url);
    const navegador = new URL(origem);
    const host = request.headers.get("host");
    const destino = host ? new URL(`${url.protocol}//${host}`) : url;
    return loopback(navegador) && loopback(destino) && navegador.protocol === destino.protocol && navegador.port === destino.port;
  } catch {
    return false;
  }
}

function registros(nome: string): Registro[] {
  const quadros = estado.quadrosManuaisDaPrevia ??= new Map();
  const salvo = quadros.get(nome);
  if (salvo) return salvo;
  const vazio: Registro[] = [];
  quadros.set(nome, vazio);
  return vazio;
}

function projetar(quadro: Registro[], visao: Visao) {
  return quadro.map(({ origem, evidencia, conclusoesAnteriores, ...cartao }) => visao === "gestor" ? { ...cartao, origem, evidencia, conclusoesAnteriores } : cartao);
}

function preservarConclusao(cartao: Registro, destino: unknown) {
  if (cartao.status !== "Concluído" || destino === "Concluído" || !cartao.evidencia) return;
  (cartao.conclusoesAnteriores ??= []).push({ quando: cartao.concluidoEm ?? null, atualizacao: cartao.atualizacao, evidencia: cartao.evidencia });
}

function campo(valor: unknown, maximo: number) {
  if (typeof valor !== "string" || valor.length > maximo) return "";
  return valor.trim();
}

function dataValida(valor: unknown): valor is string {
  if (typeof valor !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

export function GET(request: Request) {
  if (!local(request)) return new NextResponse(null, { status: 404 });
  const params = new URL(request.url).searchParams;
  const visao = params.get("visao") === "gestor" ? "gestor" : "agencia";
  return responder({ cartoes: projetar(registros(espaco(params.get("teste"))), visao) });
}

export async function POST(request: Request) {
  if (!local(request)) return new NextResponse(null, { status: 404 });
  if (!origemLocal(request)) return responder({ erro: "Abra o teste na própria prévia local." }, 403);
  const params = new URL(request.url).searchParams;
  if (params.get("visao") !== "gestor") return responder({ erro: "Crie ou atualize o cartão pela Mesa do gestor." }, 403);

  let corpo: Record<string, unknown>;
  try {
    const entrada: unknown = await request.json();
    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) throw new Error("formato");
    corpo = entrada as Record<string, unknown>;
  } catch {
    return responder({ erro: "Preencha o formulário do cartão." }, 400);
  }

  const teste = espaco(params.get("teste"));
  const quadro = registros(teste);
  const lotes = estado.lotesMeetDaPrevia ??= new Map<string, LoteDeCartoes>();

  if (corpo.acao === "analisar-meet") {
    const texto = campo(corpo.texto, limiteTranscricao);
    if (!texto) return responder({ erro: "O arquivo precisa conter texto legível e ter até um milhão de caracteres." }, 400);
    try {
      const analise = await analisarMeet(texto, campo(corpo.anunciantes, 2_200));
      const lote = { id: randomUUID(), ...analise };
      lotes.set(teste, lote);
      return responder({ lote });
    } catch (erro) {
      const mensagem = erro instanceof Error && erro.message.startsWith("Informe até 20") ? erro.message : "Não foi possível analisar a transcrição localmente. Tente novamente.";
      return responder({ erro: mensagem }, 422);
    }
  }

  if (corpo.acao === "adicionar-lote-meet") {
    const lote = lotes.get(teste);
    if (!lote || lote.id !== corpo.loteId) return responder({ erro: "Gere as sugestões novamente antes de adicionar o lote." }, 409);
    if (!Array.isArray(corpo.ids) || !corpo.ids.length || corpo.ids.length > lote.sugestoes.length) {
      return responder({ erro: "Selecione pelo menos um cartão gerado." }, 400);
    }
    const ids = new Set(corpo.ids);
    const selecionados = lote.sugestoes.filter(c => ids.has(c.id));
    if (selecionados.length !== ids.size) return responder({ erro: "A seleção contém um cartão fora do lote." }, 400);

    const existentes = new Set(quadro.map(c => c.id));
    const novos: Registro[] = selecionados.filter(c => !existentes.has(c.id)).map(c => ({
      id: c.id, anunciante: c.anunciante, titulo: c.titulo, descricao: [c.acao, ...c.detalhes].join("\n"),
      prazo: c.prazo, responsavel: c.responsavel, status: c.status, revisao: 0, atualizacao: null, evidencia: null,
      origem: { fonte: "meet", trecho: c.horarios.length ? `Horários no arquivo: ${c.horarios.join(", ")}.` : "Arquivo sem marcação de horário para esta ação." },
    }));
    quadro.push(...novos);
    return responder({ cartoes: projetar(quadro, "gestor"), adicionados: novos.length, repetidos: selecionados.length - novos.length,
      selecionado: (novos[0] ?? selecionados[0])?.id });
  }

  if (corpo.acao === "criar") {
    const titulo = campo(corpo.titulo, 120), descricao = campo(corpo.descricao, 800), trecho = campo(corpo.trecho, 8000);
    const { fonte } = corpo;
    const prazo = corpo.prazo === "" || corpo.prazo == null ? null : corpo.prazo;
    if (!titulo || !descricao) return responder({ erro: "Preencha o título e o que precisa ser feito." }, 400);
    if (prazo !== null && !dataValida(prazo)) return responder({ erro: "Confira o prazo informado." }, 400);
    if (corpo.trecho != null && (typeof corpo.trecho !== "string" || corpo.trecho.length > 8000)) return responder({ erro: "Use até 8.000 caracteres no trecho original." }, 400);
    const origem = trecho && (fonte === "whatsapp" || fonte === "meet") ? { fonte: fonte as Fonte, trecho } : undefined;
    if (trecho && !origem) return responder({ erro: "Escolha a origem do trecho." }, 400);
    const existente = quadro.find(c => c.status !== "Concluído" && c.titulo === titulo && c.descricao === descricao
      && c.origem?.fonte === origem?.fonte && c.origem?.trecho === origem?.trecho && c.prazo === prazo);
    if (existente) return responder({ cartoes: projetar(quadro, "gestor"), selecionado: existente.id, repetido: true });
    const cartao: Registro = { id: randomUUID(), titulo, descricao, prazo, responsavel: "Gestor de exemplo", status: "A fazer",
      revisao: 0, atualizacao: null, origem, evidencia: null };
    quadro.push(cartao);
    return responder({ cartoes: projetar(quadro, "gestor"), selecionado: cartao.id }, 201);
  }

  if (corpo.acao === "mover" || corpo.acao === "atualizar") {
    const cartao = quadro.find(c => c.id === corpo.id);
    if (!cartao) return responder({ erro: "Este cartão não está mais no quadro local." }, 404);
    if (cartao.revisao !== corpo.revisao) return responder({ erro: "O cartão mudou em outra aba. Confira os dados atualizados." }, 409);
    const { status, prazo } = corpo;
    if (corpo.acao === "mover") {
      if (!statusEditaveis.includes(status as Status)) return responder({ erro: "Escolha uma coluna do quadro." }, 400);
      if (status === cartao.status) return responder({ cartoes: projetar(quadro, "gestor"), selecionado: cartao.id });
      if (status === "Concluído") return responder({ erro: "Para concluir, registre a atualização e a evidência." }, 400);
      preservarConclusao(cartao, status);
      Object.assign(cartao, { status, evidencia: null, concluidoEm: null, revisao: cartao.revisao + 1 });
      return responder({ cartoes: projetar(quadro, "gestor"), selecionado: cartao.id });
    }
    const atualizacao = campo(corpo.atualizacao, 800);
    const evidencia = campo(corpo.evidencia, 400);
    const prazoAtualizado = prazo === "" ? null : prazo;
    if (!statusEditaveis.includes(status as Status) || (prazoAtualizado !== null && !dataValida(prazoAtualizado))
      || !atualizacao || (status === "Concluído" && !evidencia)) {
      return responder({ erro: "Informe o status e a atualização. Para concluir, registre também uma evidência." }, 400);
    }
    preservarConclusao(cartao, status);
    Object.assign(cartao, { status, prazo: prazoAtualizado, atualizacao, evidencia: status === "Concluído" ? evidencia : null,
      concluidoEm: status === "Concluído" ? (cartao.concluidoEm ?? new Date().toISOString()) : null, revisao: cartao.revisao + 1 });
    return responder({ cartoes: projetar(quadro, "gestor"), selecionado: cartao.id });
  }
  return responder({ erro: "Ação inválida na prévia local." }, 400);
}
