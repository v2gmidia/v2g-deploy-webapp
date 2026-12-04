import type { RegistroDaImplantacao } from "./implantacao.ts";

const DATA_EM_BRASILIA = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const DATA_HORA_EM_BRASILIA = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo", hourCycle: "h23",
});

export function dataHoraNaAgenda(instante: Date): string {
  return DATA_HORA_EM_BRASILIA.format(instante).replace(" ", "T");
}

export function hojeNaAgenda(agora = new Date()): string {
  return DATA_EM_BRASILIA.format(agora);
}

export function reunioesDaMesa<Id extends string | number>(registros: readonly RegistroDaImplantacao<Id>[], gestorId: string, hoje: string) {
  const doGestor = registros.filter(registro => registro.gestorId === gestorId);
  // Os horários da prévia estão em data e hora locais de Brasília, no formato YYYY-MM-DDTHH:mm.
  doGestor.sort((a, b) => (a.reuniao ?? "9999").localeCompare(b.reuniao ?? "9999"));
  const deHoje = doGestor.filter(registro => registro.reuniao?.slice(0, 10) === hoje);
  return {
    hoje: deHoje,
    aRealizar: deHoje.filter(registro => !registro.reuniaoConcluida),
    concluidas: deHoje.filter(registro => registro.reuniaoConcluida),
    outros: doGestor.filter(registro => registro.reuniao?.slice(0, 10) !== hoje),
  };
}

export function registrarConclusaoDaReuniao(registros: RegistroDaImplantacao[], gestorId: string,
  clienteId: number, concluida: boolean, hoje = hojeNaAgenda()): RegistroDaImplantacao[] {
  return registros.map(registro => registro.clienteId === clienteId && registro.gestorId === gestorId
    && registro.reuniao && registro.reuniao.slice(0, 10) <= hoje
    ? { ...registro, reuniaoConcluida: concluida } : registro);
}
