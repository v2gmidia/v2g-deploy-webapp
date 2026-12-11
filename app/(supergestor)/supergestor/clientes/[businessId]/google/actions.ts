"use server";

import { revalidatePath } from "next/cache";
import { vinculosGoogleDaMesaAutenticada } from "@/lib/gestor/vinculo-google-qa-servidor";

export async function confirmarVinculoGoogle(businessId: string, _anterior: { erro?: string }, _dados: FormData) {
  const vinculos = await vinculosGoogleDaMesaAutenticada();
  const resposta = await vinculos.abrir(businessId, true);
  if (resposta.estado !== "vinculado") return { erro: "Não foi possível confirmar o vínculo. Recarregue para conferir o estado da conta." };
  revalidatePath(`/supergestor/clientes/${businessId}/google`);
  return {};
}
