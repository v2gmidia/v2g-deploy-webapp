import { execFile } from "node:child_process";
import { resolve } from "node:path";
import type { CartaoSugerido } from "../contrato-local";
import { sugerirAcoesComplementares } from "./acoes-complementares";

type Anunciante = { id: string; nome: string; aliases?: string[]; aliasesAConfirmar?: string[] };
const exemplo: Anunciante[] = [
  { id: "fleetlink", nome: "Fleetlink", aliases: ["Fleet Link", "Flit Link", "Frit Link", "Flink", "F Link", "Flit"] },
  { id: "sfinge", nome: "Sfinge", aliases: ["Esfinge", "Sfinge Mobilidade Elétrica"] },
  { id: "curi", nome: "Curi Arborismo", aliases: ["Cure Arborismo", "Curi", "Cury", "Cura", "CUR"] },
  { id: "brotherhood", nome: "Brotherhood Barbershop", aliases: ["Brother Hood", "Brotherhoods", "Brotherhood"] },
  { id: "navegue", nome: "Navegue Seguros", aliases: ["Navegue"], aliasesAConfirmar: ["na veg"] },
  { id: "versan", nome: "Versan", aliases: ["Versan Logistic"] },
];

const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function dataDaCall(texto: string) {
  const cabecalho = texto.slice(0, 500);
  const numerica = cabecalho.match(/\breun[ií][aã]o\b[^\n\r]{0,45}\b(20\d{2})[/-](\d{2})[/-](\d{2})\b/i);
  const escrita = cabecalho.match(/\breun[ií][aã]o\s+em\s+(\d{1,2})\s+de\s+([a-zç]{3,10})\.?\s+de\s+(20\d{2})\b/i);
  const mes = meses.indexOf(escrita?.[2]?.toLowerCase().slice(0, 3) ?? "") + 1;
  const candidata = numerica ? numerica.slice(1, 4).join("-")
    : escrita?.[1] && escrita[3] && mes ? `${escrita[3]}-${String(mes).padStart(2, "0")}-${escrita[1].padStart(2, "0")}` : null;
  if (!candidata) return null;
  const data = new Date(`${candidata}T00:00:00Z`);
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === candidata ? candidata : null;
}

const chaveNome = (nome: string) => nome.normalize("NFD").replace(/\p{Diacritic}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function clienteNoCabecalho(texto: string) {
  const linhas = texto.split(/\r\n?|\n/u, 12);
  for (const linha of linhas) {
    const titulo = linha.match(/^\s*(?:bate[ -]papo|reunião|conversa|call)\s+com\s+(.{2,100}?)\s*[-–—]\s*(?:transcrição|anotações(?: do gemini)?)\s*$/iu);
    if (titulo?.[1]) return titulo[1].trim();
  }
  return null;
}

type Resultado = {
  cartoes: {
    id: string; anuncianteId: string; anunciante: string; tipo: string; titulo: string; acao: string;
    detalhes: string[]; responsaveisSugeridos: string[]; statusSugerido: CartaoSugerido["status"];
    prazoNaCall: string | null; precisaConfirmarConta: boolean; fontes: { horario: string | null }[];
  }[];
  pendencias: unknown[];
  gravarNoQuadro: false;
  envios: false;
};

export async function analisarMeet(texto: string, nomes: string): Promise<{ sugestoes: CartaoSugerido[]; trechosAmbiguos: number }> {
  const doCabecalho = clienteNoCabecalho(texto);
  const informados = nomes.trim() ? nomes.split(/[,;\n]+/).map(nome => nome.trim()).filter(Boolean) : doCabecalho ? [doCabecalho] : [];
  const extras = new Map(informados.map(nome => [chaveNome(nome), nome]));
  if (extras.size > 20 || [...extras].some(([id, nome]) => id.length < 2 || id.length > 80 || nome.length > 100)) {
    throw new Error("Informe até 20 nomes de anunciantes com pelo menos duas letras ou números.");
  }
  const catalogo = extras.size ? [...extras].map(([id, nome]) => exemplo.find(c =>
    [c.nome, ...(c.aliases ?? []), ...(c.aliasesAConfirmar ?? [])].some(alias => chaveNome(alias) === id)) ?? { id, nome }) : exemplo;
  const unicos = [...new Map(catalogo.map(item => [item.id, item])).values()];
  const entrada = JSON.stringify({ texto, data: dataDaCall(texto), catalogo: unicos,
    anuncianteInicial: unicos.length === 1 ? unicos[0]?.id ?? null : null,
    responsaveis: extras.size ? {} : { gestor: "Cauã", agencia: "Matheus" } });

  const caminho = resolve(process.cwd(), "..", "webapp-supergestor-automacoes-local-25-11", "analisar-transcricao.mjs");
  const resposta = await new Promise<string>((retornar, falhar) => {
    const filho = execFile(process.execPath, [caminho, "--stdin"], {
      encoding: "utf8", timeout: 10_000, maxBuffer: 2_000_000, windowsHide: true,
      // A transcrição vai pela entrada padrão, sem arquivos e sem credenciais do WebApp.
      env: { NODE_ENV: "development", ...(process.platform === "win32" && process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}) },
    }, (erro, stdout) => erro ? falhar(new Error("O gerador local está indisponível. Tente novamente.")) : retornar(stdout));
    filho.stdin?.on("error", () => { /* O encerramento já é tratado por execFile. */ });
    filho.stdin?.end(entrada, "utf8");
  });
  const resultado = JSON.parse(resposta) as Resultado;
  if (!Array.isArray(resultado.cartoes) || !Array.isArray(resultado.pendencias) || resultado.gravarNoQuadro !== false || resultado.envios !== false) {
    throw new Error("Não foi possível ler as sugestões do gerador local.");
  }

  const retomadas = new Set(resultado.cartoes.filter(c => c.tipo === "retomar_captacao").map(c => c.anuncianteId));
  const sugestoes: CartaoSugerido[] = resultado.cartoes.map(c => ({
    id: c.id, anunciante: c.anunciante, titulo: c.titulo, acao: c.acao, detalhes: c.detalhes,
    responsavel: c.responsaveisSugeridos.length ? `${c.responsaveisSugeridos.join(" e ")} (sugestão)` : "A definir",
    status: c.statusSugerido, prazo: c.prazoNaCall,
    horarios: [...new Set(c.fontes.flatMap(f => f.horario ? [f.horario] : []))],
    confirmarConta: c.precisaConfirmarConta,
    possivelDuplicidade: c.tipo === "finalizar_campanhas" && retomadas.has(c.anuncianteId),
  }));
  const unico = unicos.length === 1 ? unicos[0] : undefined;
  if (unico) sugestoes.push(...sugerirAcoesComplementares(texto, unico));
  return { trechosAmbiguos: resultado.pendencias.length, sugestoes };
}
