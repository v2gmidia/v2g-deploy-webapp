export const LIMITE_CLIENTES_GESTOR = 50;
export type PlataformaDaImplantacao = "meta" | "google";
export const NOME_PLATAFORMA = { meta: "Meta", google: "Google Ads" };

export type GestorDaImplantacao = { id: string; nome: string; email: string; ativo: boolean };
export type AgenciaAtribuida = { agenciaId: string; gestorId: string; clientes: number };

/** Conta empresas, independentemente de quantas plataformas cada uma usa. */
export function selecionarGestorDaAgencia(entrada: {
  agenciaId: string;
  clientesDaAgencia: number;
  gestores: readonly GestorDaImplantacao[];
  atribuicoes: readonly AgenciaAtribuida[];
}): GestorDaImplantacao | null {
  const { agenciaId, clientesDaAgencia, gestores, atribuicoes } = entrada;
  if (!agenciaId || !Number.isSafeInteger(clientesDaAgencia) || clientesDaAgencia < 1 || clientesDaAgencia > LIMITE_CLIENTES_GESTOR) return null;
  const donos = atribuicoes.filter(item => item.agenciaId === agenciaId);
  if (donos.length > 1) return null;

  const cargaExterna = new Map<string, number>();
  for (const atribuicao of atribuicoes) {
    if (!Number.isSafeInteger(atribuicao.clientes) || atribuicao.clientes < 1) return null;
    if (atribuicao.agenciaId === agenciaId) continue;
    cargaExterna.set(atribuicao.gestorId, (cargaExterna.get(atribuicao.gestorId) ?? 0) + atribuicao.clientes);
  }

  return gestores.find(gestor => gestor.ativo
    && (!donos[0] || donos[0].gestorId === gestor.id)
    && (cargaExterna.get(gestor.id) ?? 0) + clientesDaAgencia <= LIMITE_CLIENTES_GESTOR) ?? null;
}

export function vagasReservadas(ids: readonly number[], plataformas: Partial<Record<number, PlataformaDaImplantacao[]>>) {
  return ids.reduce((total, id) => total + Math.max(1, new Set(plataformas[id] ?? []).size), 0);
}

export type BriefingDaImplantacao = {
  negocio: Record<string, string>;
  acessos: Record<string, string>;
  concluido: boolean;
};

export type RegistroDaImplantacao<Id extends number | string = number> = {
  clienteId: Id;
  agenciaId: string;
  agencia: string;
  anunciante: string;
  plataformas: PlataformaDaImplantacao[];
  gestorId: string | null;
  briefing: BriefingDaImplantacao;
  reuniao: string | null;
  reuniaoConcluida?: boolean;
  reservaEmRevisao?: boolean;
};

export function estadoDaImplantacao(registro: RegistroDaImplantacao<number | string>): string {
  if (!registro.gestorId) return "Aguardando responsável";
  if (registro.reservaEmRevisao) return "Conferir reserva no Google Agenda";
  if (registro.reuniao && registro.reuniaoConcluida) return "Reunião de acessos realizada";
  if (registro.reuniao) return "Reunião de acessos agendada na prévia";
  return registro.briefing.concluido ? "Aguardando agendamento" : "Aguardando onboarding da agência";
}

export type EmailDeImplantacao = { chave: string; para: string; assunto: string; texto: string };

/** Conteúdo do aviso; as respostas do onboarding ficam na Mesa. */
export function prepararEmailDeImplantacao(registro: RegistroDaImplantacao, gestor: GestorDaImplantacao): EmailDeImplantacao | null {
  if (!gestor.ativo || gestor.id !== registro.gestorId || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(gestor.email) || !registro.plataformas.length) return null;
  const plataformas = registro.plataformas.map(plataforma => NOME_PLATAFORMA[plataforma]).join(" e ");
  return {
    chave: `implantacao/${registro.agenciaId}/${registro.clienteId}/registro`,
    para: gestor.email,
    assunto: "V2G | Novo anunciante para acompanhar",
    texto: [
      "Você é o gestor responsável por este novo anunciante.",
      "",
      `Agência: ${registro.agencia}`,
      `Anunciante: ${registro.anunciante}`,
      `Plataformas: ${plataformas}`,
      "",
      "A agência vai preencher o onboarding e agendar a reunião de acessos. Acompanhe o briefing e o horário na Mesa do gestor.",
    ].join("\n"),
  };
}
