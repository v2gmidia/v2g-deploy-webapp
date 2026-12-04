import { notFound } from "next/navigation";
import { hojeNaAgenda } from "@/lib/agencia/agenda-da-mesa";
import "@/app/(fluxo)/onboarding/onboarding-editorial.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Entrada de clientes · Demonstração — V2G", robots: { index: false, follow: false } };

/** Prévia estritamente local: fixtures na memória, sem sessão, banco, cobrança ou conexão de ativos. */
export default async function PreviaVagasDaAgencia({ searchParams }: { searchParams: Promise<{ vagas?: string; visao?: string; cliente?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const [parametros, { MesaShell }] = await Promise.all([searchParams, import("@/app/(supergestor)/MesaShell")]);
  const hoje = hojeNaAgenda();
  if (parametros.visao === "mesa-qa") {
    const [{ ImplantacoesDaMesa }, { dadosDoEnsaioDaAgenda }] = await Promise.all([
      import("@/components/agencia/ImplantacoesDaMesa"), import("./dados-mesa"),
    ]);
    return <MesaShell nome="Ensaio local · Victor" previa><ImplantacoesDaMesa {...dadosDoEnsaioDaAgenda(hoje)} /></MesaShell>;
  }
  if (parametros.visao === "mesa") {
    const [{ MesaDemonstracao }, { dadosDaMesa }] = await Promise.all([
      import("./MesaDemonstracao"), import("./dados-mesa"),
    ]);
    return <MesaShell nome="Cauã · demonstração" previa>
      <MesaDemonstracao {...dadosDaMesa(hoje)} hojeInicial={hoje} clienteInicial={parametros.cliente === "1" ? 1 : undefined} />
    </MesaShell>;
  }
  const [{ EntradaEmLote, CarteiraDaPrevia, MesaImplantacaoPrevia }, { Casco }] = await Promise.all([
    import("@/components/agencia/EntradaEmLote"), import("@/components/ui/Casco"),
  ]);
  return <EntradaEmLote vagasContratadas={parametros.vagas === "2" ? 2 : 20} carteira={
    <Casco previa nome="Pessoa de exemplo" nomeNegocio="Agência de exemplo" rotuloDaConta="Agência de exemplo" inicial="A" rotaAtiva="/inicio">
      <CarteiraDaPrevia />
    </Casco>
  } mesa={<MesaShell nome="Cauã · demonstração" previa><MesaImplantacaoPrevia hojeInicial={hoje} /></MesaShell>} />;
}

