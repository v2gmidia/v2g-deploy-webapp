"use server";

import { revalidatePath } from "next/cache";
import { carregarAgendaDoGestor } from "@/lib/agencia/agenda-da-mesa-servidor";
import { UUID_AGENCIA } from "@/lib/agencia/contexto";
import { createAdminClient } from "@/lib/supabase/admin";

export async function salvarConclusaoDaReuniao(clienteId: string, chave: string, concluida: boolean) {
  const erro = "Não foi possível salvar. Recarregue a Mesa e tente novamente.";
  if (typeof clienteId !== "string" || !UUID_AGENCIA.test(clienteId) || typeof chave !== "string"
    || !/^[0-9a-f]{64}$/.test(chave) || typeof concluida !== "boolean") return { erro };
  try {
    // A identidade enviada pela tela só vale enquanto coincidir com a reserva Google atual.
    const agenda = await carregarAgendaDoGestor();
    if (agenda.status !== "disponivel" || !agenda.conclusoesDisponiveis) return { erro };
    const registro = agenda.registros.find(item => item.clienteId === clienteId);
    if (!registro?.reuniao || registro.reuniao.slice(0, 10) > agenda.hojeInicial || agenda.chavesDeReserva[clienteId] !== chave) {
      revalidatePath("/supergestor/reunioes");
      return { erro: "O horário da reunião mudou ou ficou indisponível. Confira a agenda antes de marcar." };
    }
    const { data, error } = await createAdminClient().rpc("set_manager_access_meeting_completion", {
      p_reservation_key: chave, p_agency: registro.agenciaId, p_advertiser: registro.clienteId,
      p_operator: agenda.gestorId, p_completed: concluida,
    });
    if (error || data !== true) return { erro };
    revalidatePath("/supergestor/reunioes");
    return { ok: true };
  } catch {
    return { erro };
  }
}
