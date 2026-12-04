import { notFound } from "next/navigation";
import Link from "next/link";
import { ImplantacoesDaMesa } from "@/components/agencia/ImplantacoesDaMesa";
import { carregarAgendaDoGestor } from "@/lib/agencia/agenda-da-mesa-servidor";
import { PAGINA_AGENDA_QA } from "@/lib/agencia/agenda-da-mesa-google-qa";
import { salvarConclusaoDaReuniao } from "./actions";

export const metadata = { title: "Reuniões de acesso · V2G" };
export const dynamic = "force-dynamic";

export default async function ReunioesDoGestorPage() {
  const agenda = await carregarAgendaDoGestor();
  if (agenda.status === "negado") notFound();
  if (agenda.status === "conectar") return <section>
    <h1>Reuniões de acesso</h1>
    <Link href={PAGINA_AGENDA_QA}>Conectar Google Agenda</Link>
  </section>;
  if (agenda.status !== "disponivel") return <section>
    <h1>Reuniões de acesso</h1>
    <p role="status">Não foi possível conferir a agenda. Recarregue a página para tentar novamente.</p>
  </section>;
  return <ImplantacoesDaMesa registros={agenda.registros} gestorId={agenda.gestorId}
    fichas={agenda.fichas} hojeInicial={agenda.hojeInicial} conclusoesIndisponiveis={!agenda.conclusoesDisponiveis}
    chavesDeReserva={agenda.chavesDeReserva} salvarConclusao={salvarConclusaoDaReuniao} />;
}
