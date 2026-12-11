"use client";

import { useActionState } from "react";

export function ConfirmarVinculo({ confirmar }: {
  confirmar: (estado: { erro?: string }, dados: FormData) => Promise<{ erro?: string }>;
}) {
  const [estado, acao, pendente] = useActionState(confirmar, {});
  return <form action={acao}>
    <button type="submit" className="cta" disabled={pendente}>{pendente ? "Confirmando…" : "Confirmar vínculo"}</button>
    {estado.erro && <p className="form-error" role="alert">{estado.erro}</p>}
  </form>;
}
