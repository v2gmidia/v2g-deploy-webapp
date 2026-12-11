import { notFound } from "next/navigation";
import { espaco } from "./contrato-local";

export const dynamic = "force-dynamic";
export const metadata = { title: "Chamados de tráfego · Prévia local — V2G" };

export default async function PreviaChamados({ searchParams }: {
  searchParams: Promise<{ visao?: string; teste?: string; entrada?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();

  const parametros = await searchParams;
  const visao = parametros.visao === "agencia" ? "agencia" : "gestor";
  const teste = espaco(parametros.teste);
  const { QuadroInterativo } = await import("./QuadroInterativo");
  const painel = <QuadroInterativo visao={visao} teste={teste} iniciarImportacao={visao === "gestor" && (parametros.entrada === "arquivo" || parametros.entrada === "meet")} />;
  if (visao === "agencia") {
    const { Casco } = await import("@/components/ui/Casco");
    return <Casco previa nome="Agência de exemplo" rotuloDaConta="Agência de exemplo" inicial="A" testeBoards={teste}>
      {painel}
    </Casco>;
  }

  const { MesaShell } = await import("@/app/(supergestor)/MesaShell");
  return <MesaShell previa nome="Gestor de exemplo" testeBoards={teste}>{painel}</MesaShell>;
}
