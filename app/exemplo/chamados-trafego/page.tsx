import { notFound } from "next/navigation";
import { espaco } from "./contrato-local";
import { NavItem } from "@/components/ui/NavItem";

export const dynamic = "force-dynamic";
export const metadata = { title: "Chamados de tráfego · Prévia local — V2G" };

export default async function PreviaChamados({ searchParams }: {
  searchParams: Promise<{ visao?: string; teste?: string; entrada?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();

  const parametros = await searchParams;
  const visao = parametros.visao === "agencia" ? "agencia" : "gestor";
  const teste = espaco(parametros.teste);
  const rota = `/chamados-trafego?visao=${visao}&teste=${teste}`;
  const { QuadroInterativo } = await import("./QuadroInterativo");
  const painel = <QuadroInterativo visao={visao} teste={teste} iniciarImportacao={visao === "gestor" && (parametros.entrada === "arquivo" || parametros.entrada === "meet")} />;
  if (visao === "agencia") {
    const { Casco } = await import("@/components/ui/Casco");
    return <Casco previa nome="Agência de exemplo" rotuloDaConta="Agência de exemplo" inicial="A"
      navegacaoDaPrevia={<NavItem href={rota} ativo icone={<svg aria-hidden="true" className="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.5" y="4" width="13" height="12" rx="2"/><path d="M7 8h6m-6 4h4"/></svg>}>Chamados</NavItem>}>
      {painel}
    </Casco>;
  }

  const { MesaShell } = await import("@/app/(supergestor)/MesaShell");
  return <MesaShell previa nome="Gestor de exemplo" navegacaoDaPrevia={<a href={`/exemplo${rota}`} aria-current="page">Chamados</a>}>{painel}</MesaShell>;
}
