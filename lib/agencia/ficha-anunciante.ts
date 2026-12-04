import { ATIVIDADES_SUGERIDAS, normalizarAtividade } from "../onboarding/atividades.ts";
import { normalizarDocumentoAnunciante, type TipoDocumentoAnunciante } from "./documento-anunciante.ts";
import municipios from "./municipios-ibge.json";

// Recorte da API de Localidades do IBGE, com os códigos e nomes de cada UF.
export const UFS_DA_FICHA = Object.keys(municipios).sort();
export const ATIVIDADE_OUTROS = "Outros";
type Municipio = [codigo: number, nome: string];

export function municipiosDaUf(uf: string): Municipio[] {
  return Object.hasOwn(municipios, uf) ? municipios[uf as keyof typeof municipios] as Municipio[] : [];
}

export type RascunhoDaFicha = {
  nomeLegal: string;
  tipoDocumento: TipoDocumentoAnunciante;
  documento: string;
  uf: string;
  cidade: string;
  atividade: string;
  atividadeOutra: string;
  site: string;
  instagram: string;
};

export type FichaAnunciante = RascunhoDaFicha & { municipioId: number };
export type ErrosDaFicha = Partial<Record<keyof RascunhoDaFicha, string>>;

function comparar(valor: string) {
  return normalizarAtividade(valor).replace(/\s+/g, " ");
}

export function acharNomeNoCatalogo<T extends string>(nomes: readonly T[], consulta: string): T | undefined {
  const termo = comparar(consulta);
  return nomes.find(nome => comparar(nome) === termo);
}

export function atividadeEhOutros(valor: string): boolean {
  return comparar(valor) === comparar(ATIVIDADE_OUTROS);
}

function lerEndereco(valor: string): URL | null {
  const texto = valor.trim();
  if (!texto || /[\s\\]/u.test(texto)) return null;
  const endereco = texto.replace(/^https?:\/\//i, "");
  if (!/^[^/@?#:]+(?:[/?#]|$)/u.test(endereco)) return null;
  try {
    const url = new URL(`https://${endereco}`);
    return url.username || url.password || url.port ? null : url;
  } catch {
    return null;
  }
}

export function normalizarSite(valor: string): string | null {
  const url = lerEndereco(valor);
  if (!url || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/i.test(url.hostname)) return null;
  if (url.hostname === "instagram.com" || url.hostname.endsWith(".instagram.com")) return null;
  return url.href;
}

const ROTAS_DO_INSTAGRAM = new Set(["p", "reel", "reels", "stories", "explore", "accounts", "direct", "tv", "about", "share"]);

export function normalizarInstagram(valor: string): string | null {
  const texto = valor.trim();
  const url = texto.startsWith("@") ? null : lerEndereco(texto);
  if (url && !["instagram.com", "www.instagram.com"].includes(url.hostname)) return null;
  const perfil = (texto.startsWith("@") ? texto.slice(1) : url?.pathname.slice(1).replace(/\/$/, ""))?.toLowerCase();
  if (!perfil || !/^[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?$/.test(perfil) || perfil.includes("..") || ROTAS_DO_INSTAGRAM.has(perfil)) return null;
  return `https://www.instagram.com/${perfil}/`;
}

export function validarFichaAnunciante(rascunho: RascunhoDaFicha): { ficha: FichaAnunciante } | { erros: ErrosDaFicha } {
  const { nomeLegal, tipoDocumento, uf } = rascunho;
  const documento = normalizarDocumentoAnunciante(tipoDocumento, rascunho.documento);
  const municipio = municipiosDaUf(uf).find(([, nome]) => comparar(nome) === comparar(rascunho.cidade));
  const outros = atividadeEhOutros(rascunho.atividade);
  const atividade = outros ? ATIVIDADE_OUTROS : acharNomeNoCatalogo(ATIVIDADES_SUGERIDAS, rascunho.atividade);
  const atividadeOutra = outros ? rascunho.atividadeOutra.trim().replace(/\s+/g, " ") : "";
  const site = rascunho.site.trim() ? normalizarSite(rascunho.site) : "";
  const instagram = rascunho.instagram.trim() ? normalizarInstagram(rascunho.instagram) : "";
  const erros: ErrosDaFicha = {};

  if (!nomeLegal.trim()) erros.nomeLegal = tipoDocumento === "cnpj" ? "Informe a razão social." : "Informe o nome completo.";
  if (!documento) erros.documento = tipoDocumento === "cpf"
    ? "Informe um CPF válido, com 11 dígitos."
    : "Informe um CNPJ válido. Os dois últimos caracteres devem ser números.";
  if (!UFS_DA_FICHA.includes(uf)) erros.uf = "Selecione a UF do anunciante.";
  if (!municipio) erros.cidade = "Escolha um município da UF selecionada.";
  if (!atividade) erros.atividade = "Selecione um ramo da lista.";
  if (outros && !/\p{L}/u.test(atividadeOutra)) erros.atividadeOutra = "Descreva o ramo de atividade do anunciante.";
  if (outros && atividadeOutra.length > 160) erros.atividadeOutra = "Use até 160 caracteres.";
  if (site === null) erros.site = "Informe um endereço de site, como exemplo.com.br.";
  if (instagram === null) erros.instagram = "Informe @perfil ou um link de perfil do Instagram.";
  if (site === "" && instagram === "") erros.site = "Preencha o site ou o Instagram do anunciante.";

  if (Object.keys(erros).length || !documento || !municipio || !atividade || site === null || instagram === null) return { erros };
  return { ficha: { ...rascunho, nomeLegal: nomeLegal.trim(), documento, municipioId: municipio[0], cidade: municipio[1], atividade, atividadeOutra, site, instagram } };
}
