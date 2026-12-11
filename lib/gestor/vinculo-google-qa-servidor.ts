import "server-only";
import { createClient } from "@/lib/supabase/server";
import { vinculoGoogleQaAtivo, vinculosGoogleDaMesa } from "./vinculo-google-qa";

export async function vinculosGoogleDaMesaAutenticada() {
  const ativo = vinculoGoogleQaAtivo();
  if (!ativo) return vinculosGoogleDaMesa(false, async () => null, async () => ({ data: null, error: null }));
  const supabase = await createClient();
  return vinculosGoogleDaMesa(true, async () => {
    const { data, error } = await supabase.auth.getUser();
    return !error && data.user?.app_metadata?.papel === "operador" ? data.user.id : null;
  }, (nome, args) => supabase.rpc(nome, args));
}
