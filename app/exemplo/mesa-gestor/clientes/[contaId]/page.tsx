import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Relatórios do cliente · Mesa do gestor — V2G" };

export default async function ClienteDaMesaPage({ params }: { params: Promise<{ contaId: string }> }) {
  const previa = process.env.NODE_ENV === "development" ? await import("../../relatorios-google/PreviaCliente") : null;
  if (!previa) notFound();
  const { contaId } = await params;
  return <previa.PreviaCliente contaId={contaId} />;
}
