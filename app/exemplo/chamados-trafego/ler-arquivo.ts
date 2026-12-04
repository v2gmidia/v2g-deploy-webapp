import { limiteTranscricao } from "./contrato-local";

export const limiteArquivo = 10 * 1024 * 1024;

function lerTxt(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function recomporFalas(texto: string) {
  const linhas: string[] = [];
  let continuacao = false;
  for (const bruta of texto.split("\n")) {
    const linha = bruta.trim();
    if (!linha) { continuacao = false; continue; }
    const falante = linha.match(/^([\p{L}][\p{L}\p{M} .'-]{0,59}):\s+/u);
    const assunto = /^(?:\d{1,2}:[0-5]\d:[0-5]\d\b|reunião\b|agora\b|próxim[oa]\b)/iu.test(linha);
    if (continuacao && !falante && !assunto) {
      linhas[linhas.length - 1] += ` ${linha}`;
      continue;
    }
    linhas.push(linha);
    continuacao = !!falante && !/^(cliente|anunciante|conta)$/i.test(falante[1] ?? "");
  }
  return linhas.join("\n");
}

async function lerPdf(bytes: Uint8Array) {
  if (!new TextDecoder().decode(bytes.subarray(0, 1024)).includes("%PDF-")) {
    throw new Error("Este arquivo não é um PDF válido.");
  }
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker-6.4.299.min.mjs";
  const tarefa = pdfjs.getDocument({ data: bytes, standardFontDataUrl: "/pdfjs-standard-fonts/", disableFontFace: true });
  const paginas: string[] = [];
  let caracteres = 0;
  try {
    const pdf = await tarefa.promise;
    for (let numero = 1; numero <= pdf.numPages; numero++) {
      const pagina = await pdf.getPage(numero);
      const { items } = await pagina.getTextContent();
      const texto = items.map(item => "str" in item ? item.str + (item.hasEOL ? "\n" : "") : "").join("");
      caracteres += texto.length + 1;
      if (caracteres > limiteTranscricao) throw new Error("O PDF tem mais de um milhão de caracteres. Envie um arquivo menor.");
      paginas.push(texto);
      pagina.cleanup();
    }
  } catch (erro) {
    if (caracteres > limiteTranscricao) throw erro;
    throw new Error(erro instanceof Error && erro.name === "PasswordException"
      ? "O PDF está protegido. Selecione uma cópia sem senha."
      : "Não foi possível ler o PDF. Tente outro arquivo.");
  } finally {
    await tarefa.destroy().catch(() => {});
  }
  const texto = recomporFalas(paginas.join("\n"));
  if (!texto.trim()) throw new Error("O PDF não tem texto selecionável. Envie a versão em TXT ou um PDF com texto.");
  return texto;
}

export async function lerArquivoDeChamados(arquivo: File) {
  const extensao = arquivo.name.split(".").at(-1)?.toLowerCase();
  if (extensao !== "txt" && extensao !== "pdf") throw new Error("Selecione um arquivo TXT ou PDF.");
  if (!arquivo.size) throw new Error("O arquivo está vazio.");
  if (arquivo.size > limiteArquivo) throw new Error("O arquivo precisa ter até 10 MB.");
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  const texto = (extensao === "pdf" ? await lerPdf(bytes) : lerTxt(bytes)).trim();
  if (!texto || texto.includes("\0")) throw new Error("O arquivo não contém texto legível.");
  if (texto.length > limiteTranscricao) throw new Error("O arquivo tem mais de um milhão de caracteres. Envie um arquivo menor.");
  return texto;
}
