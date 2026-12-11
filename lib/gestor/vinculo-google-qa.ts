import { dataDaLeitura, uuidDaLeitura } from "./contrato-metricas";

const ORIGEM_QA = "https://zskpijnqgkqwxksqmzmf.supabase.co";
const customerGoogle = /^\d{10}$/;

export function vinculoGoogleQaAtivo(env = process.env) {
  return env.V2G_MESA_GOOGLE_QA_ENABLED === "true" && env.NEXT_PUBLIC_SUPABASE_URL === ORIGEM_QA;
}

export type FichaGoogleQa = { businessId: string; nome: string };
type DadosVinculo = FichaGoogleQa & (
  { estado: "pendente" } | { estado: "pronto" | "vinculado"; mccId: string; customerId: string }
);
export type ResultadoVinculoGoogleQa = DadosVinculo | { estado: "negado" | "indisponivel" };
export type RelatorioGoogleQa = {
  cadencia: "semanal" | "mensal"; desde: string; ate: string; texto: string; ficticio: boolean;
};
type RelatoriosGoogleQa = { estado: "ok"; itens: RelatorioGoogleQa[] } | { estado: "indisponivel" };

type SessaoDoOperador = () => Promise<string | null>;
type RpcGoogleQa = (nome: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>;

function lerFicha(raw: unknown): FichaGoogleQa | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  return uuidDaLeitura(row.business_id) && typeof row.nome === "string" && row.nome.trim()
    ? { businessId: row.business_id, nome: row.nome } : null;
}

export function vinculosGoogleDaMesa(ativo: boolean, operador: SessaoDoOperador, rpc: RpcGoogleQa) {
  return {
    async listar(): Promise<FichaGoogleQa[]> {
      if (!ativo) return [];
      try {
        if (!uuidDaLeitura(await operador())) return [];
        const { data, error } = await rpc("listar_fichas_google_mesa_qa");
        if (error || !Array.isArray(data)) return [];
        const fichas = data.map(lerFicha);
        if (fichas.some(f => !f)) return [];
        return fichas.filter(f => f !== null);
      } catch { return []; }
    },
    async abrir(businessId: string, confirmar = false): Promise<ResultadoVinculoGoogleQa> {
      if (!ativo || !uuidDaLeitura(businessId)) return { estado: "negado" };
      try {
        if (!uuidDaLeitura(await operador())) return { estado: "negado" };
        const { data, error } = await rpc("vinculo_google_mesa_qa", { p_business_id: businessId, p_confirmar: confirmar });
        if (error || !Array.isArray(data) || data.length > 1) return { estado: "indisponivel" };
        if (!data.length) return { estado: "negado" };
        const [row] = data;
        const ficha = lerFicha(row);
        if (ficha?.businessId !== businessId) return { estado: "indisponivel" };
        if (row.estado === "pendente" && row.mcc_id === null && row.customer_id === null)
          return { ...ficha, estado: "pendente" };
        if ((row.estado === "pronto" || row.estado === "vinculado") && typeof row.mcc_id === "string"
          && customerGoogle.test(row.mcc_id) && typeof row.customer_id === "string"
          && customerGoogle.test(row.customer_id) && row.mcc_id !== row.customer_id)
          return { ...ficha, estado: row.estado, mccId: row.mcc_id, customerId: row.customer_id };
        return { estado: "indisponivel" };
      } catch { return { estado: "indisponivel" }; }
    },
    async lerRelatorios(vinculo: DadosVinculo): Promise<RelatoriosGoogleQa> {
      if (!ativo || vinculo.estado !== "vinculado") return { estado: "indisponivel" };
      try {
        if (!uuidDaLeitura(await operador())) return { estado: "indisponivel" };
        const { data, error } = await rpc("ler_relatorios_google_mesa_qa", { p_business_id: vinculo.businessId });
        if (error || !Array.isArray(data) || data.length > 2) return { estado: "indisponivel" };
        const itens: RelatorioGoogleQa[] = [];
        for (const row of data) {
          if (!row || row.business_id !== vinculo.businessId || row.mcc_id !== vinculo.mccId || row.customer_id !== vinculo.customerId
            || !["google_ads_api", "teste_local"].includes(row.fonte) || (row.cadencia !== "semanal" && row.cadencia !== "mensal")
            || !dataDaLeitura(row.desde) || !dataDaLeitura(row.ate) || row.desde > row.ate
            || typeof row.texto !== "string" || !row.texto.trim() || row.texto.length > 20000
            || itens.some(item => item.cadencia === row.cadencia)) return { estado: "indisponivel" };
          itens.push({ cadencia: row.cadencia, desde: row.desde, ate: row.ate, texto: row.texto, ficticio: row.fonte === "teste_local" });
        }
        return { estado: "ok", itens };
      } catch { return { estado: "indisponivel" }; }
    },
  };
}
