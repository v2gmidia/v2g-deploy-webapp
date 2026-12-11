export const CAMINHO_CONFIRMACAO_EMAIL = "/auth/confirmar-email";
export const CAMINHO_COOKIE_CONFIRMACAO = "/auth";

export function tipoDeConfirmacaoEmail(valor: unknown): valor is "email" | "signup" {
  return valor === "email" || valor === "signup";
}

export function cookieDaConfirmacaoEmail(id: unknown) {
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id)) return null;
  return `v2g_confirma_email_${id}`;
}

export function tokenDeConfirmacaoEmail(valor: unknown): valor is string {
  return typeof valor === "string" && /^[A-Za-z0-9_-]{1,512}$/.test(valor);
}
