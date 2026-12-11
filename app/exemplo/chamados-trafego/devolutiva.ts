export const desfechos = {
  resolvido: "Resolvido",
  "sem-ajuste": "Configuração correta",
  "ja-ajustado": "Ajuste já aplicado",
} as const;

export type Desfecho = keyof typeof desfechos;

export function desfechoValido(valor: unknown): valor is Desfecho {
  return typeof valor === "string" && Object.hasOwn(desfechos, valor);
}

export const devolutivas: Record<Desfecho, readonly [string, ...string[]]> = {
  resolvido: [
    "A ação solicitada foi concluída.",
    "Concluímos a ação descrita no cartão.",
    "A solicitação foi atendida.",
  ],
  "sem-ajuste": [
    "A configuração foi conferida e estava correta. Nenhuma alteração foi necessária.",
    "Na revisão, a configuração estava correta e foi mantida.",
    "Conferimos a configuração. Ela estava correta e dispensou ajustes.",
  ],
  "ja-ajustado": [
    "O ajuste solicitado já estava aplicado. Nenhuma alteração adicional foi necessária.",
    "Confirmamos que o ajuste já havia sido feito.",
    "Na revisão, o ajuste já estava aplicado e foi mantido.",
  ],
};
