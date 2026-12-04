import { cnpj } from "cpf-cnpj-validator";

export type TipoDocumentoContratante = "cpf" | "cnpj";
export type DocumentoContratante = { numero: string; tipo: TipoDocumentoContratante };

const FORMATO_CNPJ = /^[0-9A-Z]{12}[0-9]{2}$/;

/** Retira a máscara e canonicaliza o CNPJ alfanumérico. CPF continua numérico. */
export function normalizarDocumentoContratante(valor: unknown): string {
  if (typeof valor !== "string" || !/^[0-9A-Za-z.\-/\s]+$/.test(valor)) return "";
  const numero = valor.replace(/[.\-/\s]/g, "").toUpperCase();
  return /^\d+$/.test(numero) || FORMATO_CNPJ.test(numero) ? numero : "";
}
export function cpfTemDigitosValidos(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  for (const tamanho of [9, 10]) {
    const soma = [...cpf.slice(0, tamanho)].reduce((total, d, i) => total + Number(d) * (tamanho + 1 - i), 0);
    const resto = (soma * 10) % 11;
    if (Number(cpf[tamanho]) !== (resto === 10 ? 0 : resto)) return false;
  }
  return true;
}
export function cnpjTemDigitosValidos(numero: string): boolean {
  return FORMATO_CNPJ.test(numero) && cnpj.isValid(numero, true);
}
/** Só dígitos verificadores. Não consulta Receita nem comprova titularidade/situação cadastral. */
export function lerDocumentoContratante(valor: unknown): DocumentoContratante | null {
  const numero = normalizarDocumentoContratante(valor);
  if (cpfTemDigitosValidos(numero)) return { numero, tipo: "cpf" };
  if (cnpjTemDigitosValidos(numero)) return { numero, tipo: "cnpj" };
  return null;
}
/** Formata inclusive o legado sem certificar validade ou situação cadastral. */
export function formatarDocumentoContratante(valor: unknown): string | null {
  const n = normalizarDocumentoContratante(valor);
  if (n.length === 11) return n.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  if (FORMATO_CNPJ.test(n)) return cnpj.format(n);
  return null;
}
export function identificarDocumentoContratante(valor: unknown): string {
  const n = normalizarDocumentoContratante(valor);
  const formato = formatarDocumentoContratante(n);
  return formato ? `${n.length === 11 ? "CPF" : "CNPJ"} ${formato}` : "Documento não informado";
}
