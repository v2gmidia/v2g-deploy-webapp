"use client";

import { useState, type ComponentProps } from "react";
import { ImplantacoesDaMesa } from "@/components/agencia/ImplantacoesDaMesa";
import { registrarConclusaoDaReuniao } from "@/lib/agencia/agenda-da-mesa";
import type { RegistroDaImplantacao } from "@/lib/agencia/implantacao";

export function MesaDemonstracao({ registrosIniciais, ...props }: Omit<ComponentProps<typeof ImplantacoesDaMesa<number>>,
  "registros" | "concluirReuniao"> & { registrosIniciais: RegistroDaImplantacao[] }) {
  const [registros, setRegistros] = useState(registrosIniciais);
  return <ImplantacoesDaMesa {...props} registros={registros} concluirReuniao={(id, concluida) => {
    setRegistros(atuais => registrarConclusaoDaReuniao(atuais, props.gestorId, id, concluida));
  }} />;
}
