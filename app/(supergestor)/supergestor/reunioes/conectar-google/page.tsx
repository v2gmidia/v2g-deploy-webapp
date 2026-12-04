import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CAMINHO_AUTORIZAR, configuracaoDaAgendaQA, fonteDaAgendaQA, sessaoDaAgendaQA,
} from "@/lib/agencia/agenda-da-mesa-google-qa";

export const metadata = { title: "Conectar Google Agenda · V2G", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const avisos = new Map([
  ["sessao", "A autorização expirou. Inicie de novo nesta página."],
  ["cancelada", "A autorização foi cancelada. Você pode tentar novamente."],
  ["conta", "Escolha no Google a mesma conta corporativa que você usa na Mesa."],
  ["calendario", "Não foi possível confirmar a leitura do calendário de reservas configurado."],
  ["falhou", "Não foi possível salvar a autorização. Tente novamente."],
]);

export default async function ConectarGooglePage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const config = configuracaoDaAgendaQA();
  if (!config || !(await sessaoDaAgendaQA(config))) notFound();
  const { estado } = await searchParams;
  let conectada = false;
  let falhaNaConsulta = false;
  try {
    conectada = !!(await fonteDaAgendaQA(config));
  } catch {
    falhaNaConsulta = true;
  }
  const aviso = avisos.get(estado ?? "");
  return <section className="card">
    <h1>Conectar Google Agenda</h1>
    <p>Use {config.email} para permitir que a Mesa consulte os horários das reuniões de acesso.</p>
    {aviso && <p className="form-warning" role="status">{aviso}</p>}
    {falhaNaConsulta && <p className="form-error" role="alert">Não foi possível consultar a conexão na Mesa.</p>}
    {conectada && <p className="form-notice" role="status">Autorização salva. <Link href="/supergestor/reunioes">Abrir reuniões de acesso</Link></p>}
    {!falhaNaConsulta && <form action={CAMINHO_AUTORIZAR} method="post">
      <button className="btn-primary" type="submit">{conectada ? "Renovar autorização" : "Autorizar leitura no Google"}</button>
    </form>}
  </section>;
}
