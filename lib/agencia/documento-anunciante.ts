import { cpfTemDigitosValidos, lerDocumentoContratante } from "../contratacao/documento-contratante.ts";

export type TipoDocumentoAnunciante = "cnpj" | "cpf";

/** Valida o formato e os dígitos verificadores da ficha. */
export function normalizarDocumentoAnunciante(tipo: TipoDocumentoAnunciante, valor: string): string | null {
  if (tipo === "cpf") return cpfTemDigitosValidos(valor) ? valor : null;
  const documento = lerDocumentoContratante(valor);
  return documento?.tipo === "cnpj" ? documento.numero : null;
}
