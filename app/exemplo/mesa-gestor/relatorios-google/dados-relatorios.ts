import "server-only";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type Rascunho = {
  chave: string;
  nome: string;
  businessId: string;
  customerId: string;
  cadencia: "semanal" | "mensal";
  periodo: { desde: string; ate: string };
  texto: string;
};

type Lote = {
  versao: string;
  modo: string;
  envioHabilitado: boolean;
  pendente: { nome: string; agencia: string; customerId: string; gestorIndicado?: string };
  fichas: Array<{
    businessId: string;
    customerId: string;
    nome: string;
    rascunhos: Rascunho[];
  }>;
};

async function lerLoteFicticio(): Promise<Lote | null> {
  try {
    const caminho = join(tmpdir(), "v2g-supergestor-mesa-local", "carteira-google.json");
    const lote: Lote = JSON.parse(await readFile(caminho, "utf8"));
    if (lote.versao !== "mesa-google-local-v2" || lote.modo !== "teste_local" || lote.envioHabilitado !== false
        || !lote.pendente || !Array.isArray(lote.fichas)) return null;
    const customerFicticio = /^999999990[1-3]$/;
    const negocioFicticio = /^00000000-0000-4000-8000-00000000002[0-2]$/;
    const ids = new Set(lote.fichas.map(f => f.businessId));
    const customers = new Set(lote.fichas.map(f => f.customerId));
    if (ids.size !== lote.fichas.length || customers.size !== lote.fichas.length) return null;
    return lote.fichas.every(f => negocioFicticio.test(f.businessId) && customerFicticio.test(f.customerId)
      && f.customerId !== lote.pendente.customerId && f.rascunhos.every(r =>
        r.businessId === f.businessId && r.customerId === f.customerId && r.nome === f.nome)) ? lote : null;
  } catch {
    return null;
  }
}

export async function lerClientesComRelatorios() {
  const lote = await lerLoteFicticio();
  if (!lote) return [];
  const clientes = lote.fichas.map(f => ({ id: f.businessId, nome: f.nome, rascunhos: f.rascunhos, pendencia: null }));
  return [...clientes, { id: lote.pendente.customerId, nome: lote.pendente.nome, rascunhos: [], pendencia: lote.pendente }];
}
