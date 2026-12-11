import { notFound } from "next/navigation";
import { vinculosGoogleDaMesaAutenticada } from "@/lib/gestor/vinculo-google-qa-servidor";
import { ConfirmarVinculo } from "./ConfirmarVinculo";
import { confirmarVinculoGoogle } from "./actions";
import { RascunhoCopiavel } from "@/app/exemplo/mesa-gestor/relatorios-google/RascunhoCopiavel";
import styles from "@/app/exemplo/mesa-gestor/relatorios-google/relatorios.module.css";

export const metadata = { title: "Google Ads · Mesa do gestor — V2G" };
export const dynamic = "force-dynamic";

export default async function GoogleDaFicha({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const servico = await vinculosGoogleDaMesaAutenticada();
  const dados = await servico.abrir(businessId);
  if (dados.estado === "negado") notFound();
  if (dados.estado === "indisponivel") return <div className="canvas">
    <a href="/supergestor">Voltar à carteira</a>
    <p className="form-warning">O vínculo Google está indisponível. Recarregue para tentar novamente.</p>
  </div>;
  if (!("nome" in dados)) notFound();
  const relatorios = dados.estado === "vinculado" ? await servico.lerRelatorios(dados) : null;
  return <div className="canvas">
    <a href="/supergestor">Voltar à carteira</a>
    <header className="page-head"><h1>{dados.nome}</h1><p>Google Ads · Homologação</p></header>
    {dados.estado === "pendente" ? <p className="form-warning">A conta Google ainda aguarda autorização para esta ficha.</p> : <>
      <dl>
        <dt>Conta do anunciante</dt><dd>{dados.customerId}</dd>
        <dt>Conta gerente</dt><dd>{dados.mccId}</dd>
      </dl>
      {dados.estado === "pronto" ? <ConfirmarVinculo confirmar={confirmarVinculoGoogle.bind(null, businessId)} />
        : <p className="form-notice" role="status">Vínculo Google confirmado.</p>}
    </>}
    {relatorios && <section className={styles.secao} aria-labelledby="relatorios-google-da-ficha">
      <h2 id="relatorios-google-da-ficha">Relatórios</h2>
      {relatorios.estado === "indisponivel" ? <p className="form-warning">Os relatórios estão indisponíveis. Recarregue para tentar novamente.</p>
        : relatorios.itens.length ? <ul className={styles.rascunhos}>
          {[...relatorios.itens].reverse().map(r => <li key={r.cadencia}>
            <RascunhoCopiavel
              titulo={`${r.cadencia === "semanal" ? "Semanal" : "Mensal"}${r.ficticio ? " · Dados fictícios" : ""}`}
              periodo={`${r.desde.split("-").reverse().join("/")} a ${r.ate.split("-").reverse().join("/")}`}
              texto={r.texto}
            />
          </li>)}
        </ul> : <p>Os relatórios aparecem aqui após a coleta desta conta.</p>}
    </section>}
  </div>;
}
