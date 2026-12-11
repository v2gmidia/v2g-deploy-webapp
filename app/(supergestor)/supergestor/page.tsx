import { Suspense } from "react";
import GestorPage from "@/app/(protected)/gestor/page";
import type { BuscaDoGestor } from "@/app/(protected)/gestor/page";
import { tituloDaAba } from "@/lib/titulos";
import CarteiraLoading from "./CarteiraLoading";
import { vinculosGoogleDaMesaAutenticada } from "@/lib/gestor/vinculo-google-qa-servidor";

export const metadata = tituloDaAba("/gestor");
export const dynamic = "force-dynamic";

async function FichasGoogleQa() {
  const fichas = await (await vinculosGoogleDaMesaAutenticada()).listar();
  if (!fichas.length) return null;
  return <section className="canvas" aria-labelledby="google-qa-da-carteira">
    <h2 id="google-qa-da-carteira">Clientes Google em homologação</h2>
    <ul>{fichas.map(ficha => <li key={ficha.businessId}>
      <a href={`/supergestor/clientes/${ficha.businessId}/google`}>{ficha.nome}</a>
    </li>)}</ul>
  </section>;
}

export default function SupergestorPage({ searchParams }: {
  searchParams: Promise<BuscaDoGestor>;
}) {
  return <>
    <Suspense fallback={null}><FichasGoogleQa /></Suspense>
    <Suspense fallback={<CarteiraLoading />}><GestorPage searchParams={searchParams} /></Suspense>
  </>;
}
