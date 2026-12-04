import "server-only";

import { createHash } from "node:crypto";
import { AutorizacaoGoogleExpirada, fonteGoogleDaMesa, listarEventosDaMesaGoogle, type FonteGoogleDaMesa } from "@/lib/agenda/google";
import { codigoDaReuniao, conciliarEventosDaMesa } from "@/lib/agencia/eventos-da-mesa";
import { configuracaoDaAgendaQA, fonteDaAgendaQA, urlDeReservasDaMesa } from "@/lib/agencia/agenda-da-mesa-google-qa";
import { contextoDoAnuncianteVinculado, UUID_AGENCIA } from "@/lib/agencia/contexto";
import { COLUNAS_VINCULO, conferirVinculos } from "@/lib/agencia/vinculos";
import type { RegistroDaImplantacao } from "@/lib/agencia/implantacao";
import { hojeNaAgenda } from "@/lib/agencia/agenda-da-mesa";
import { temAcessoWebApp } from "@/lib/contratacao/acesso";
import { lerTodasPaginas, lerTodasPaginasEmLotes } from "@/lib/multiconta/paginacao";
import { respostasBasicas } from "@/lib/onboarding/bloco-um";
import { lerBriefingDeTrafego } from "@/lib/onboarding/briefing-trafego";
import { documento } from "@/lib/onboarding/marca";
import { estadoDaConclusao } from "@/lib/onboarding/conclusao";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { FichaDaMesa } from "@/components/agencia/ImplantacoesDaMesa";

export function operadorDaAgendaDaMesa() {
  const id = process.env.V2G_AGENDA_MESA_OPERADOR_ID?.trim();
  return id && UUID_AGENCIA.test(id) && fonteGoogleDaMesa() ? id : null;
}

export function agendaDasAgenciasConfigurada() {
  return operadorDaAgendaDaMesa() !== null || configuracaoDaAgendaQA() !== null;
}

export function temAgendaDaMesa(gestorId: string) {
  return gestorId === operadorDaAgendaDaMesa() || gestorId === configuracaoDaAgendaQA()?.operadorId;
}

async function agendaConfiguradaDoGestor(gestorId: string) {
  const qa = configuracaoDaAgendaQA();
  if (qa?.operadorId === gestorId) return { fonte: await fonteDaAgendaQA(qa), url: qa.bookingUrl };
  if (gestorId !== operadorDaAgendaDaMesa()) return null;
  return { fonte: fonteGoogleDaMesa(), url: urlDeReservasDaMesa(process.env.V2G_AGENDA_MESA_BOOKING_URL?.trim()) };
}

const DIA_MS = 86_400_000;

function eventosDaAgenda(agora: Date, fonte: FonteGoogleDaMesa) {
  return listarEventosDaMesaGoogle(new Date(agora.getTime() - DIA_MS), new Date(agora.getTime() + 8 * DIA_MS), fonte);
}

type MesaConfirmada = {
  status: "disponivel"; gestorId: string; hojeInicial: string;
  registros: RegistroDaImplantacao<string>[]; fichas: Record<string, FichaDaMesa>;
  chavesDeReserva: Record<string, string>; conclusoesDisponiveis: boolean;
};

export async function carregarAgendaDoGestor(): Promise<MesaConfirmada | { status: "negado" | "indisponivel" | "conectar" }> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !temAgendaDaMesa(user.id) || user.app_metadata.papel !== "operador"
    || !(await temAcessoWebApp(supabase, user))) return { status: "negado" };

  const gestorId = user.id;
  const qa = configuracaoDaAgendaQA();
  try {
    if (qa?.operadorId === gestorId
      && (!user.email_confirmed_at || user.email?.trim().toLowerCase() !== qa.email)) return { status: "negado" };
    const agenda = await agendaConfiguradaDoGestor(gestorId);
    if (!agenda?.fonte) return { status: "conectar" };
    const fonte = agenda.fonte;
    const admin = createAdminClient();
    const atribuicoes = await lerTodasPaginas((de, ate) => admin.from("manager_accounts").select("business_id")
      .eq("operator_profile_id", gestorId).order("business_id").range(de, ate));
    if (!atribuicoes) return { status: "indisponivel" };
    const raizIds = atribuicoes.map(row => row.business_id);
    const vinculos = await lerTodasPaginasEmLotes(raizIds, (lote, de, ate) => admin.from("agency_advertisers")
      .select(COLUNAS_VINCULO).in("agency_business_id", lote).eq("legacy_shared_business", false)
      .is("revoked_at", null).order("advertiser_business_id").range(de, ate));
    if (!vinculos) return { status: "indisponivel" };

    const agora = new Date();
    const base: MesaConfirmada = {
      status: "disponivel", gestorId, hojeInicial: hojeNaAgenda(agora), registros: [], fichas: {},
      chavesDeReserva: {}, conclusoesDisponiveis: true,
    };
    if (!vinculos.length) return base;
    const titulares = [...new Set(vinculos.map(v => v.owner_profile_id))];
    if (titulares.some(id => !conferirVinculos(vinculos.filter(v => v.owner_profile_id === id), id)))
      return { status: "indisponivel" };
    const negocioIds = [...new Set(vinculos.flatMap(v => [v.agency_business_id, v.advertiser_business_id]))];
    const [negocios, contas, identidades, eventos] = await Promise.all([
      lerTodasPaginasEmLotes(negocioIds, (lote, de, ate) => admin.from("businesses")
        .select("id, name, profile_id, onboarding, city, monthly_budget, site_url, avg_ticket_min, avg_ticket_max, avg_direct_cost, target_profit_per_customer")
        .in("id", lote).order("id").range(de, ate)),
      lerTodasPaginasEmLotes(vinculos.map(v => v.advertiser_business_id), (lote, de, ate) => admin.from("ad_accounts")
        .select("id, business_id, meta_connection_id").in("business_id", lote).eq("is_active", true).order("id").range(de, ate)),
      Promise.all(titulares.map(id => admin.auth.admin.getUserById(id))),
      eventosDaAgenda(agora, fonte),
    ]);
    if (!negocios || !contas || identidades.some(r => r.error)) return { status: "indisponivel" };
    const porNegocio = new Map(negocios.map(n => [n.id, n]));
    const porTitular = new Map(identidades.map(({ data }) => [data.user?.id, data.user?.email_confirmed_at ? data.user.email : undefined]));
    const destinos = vinculos.flatMap(vinculo => {
      const emailVerificado = porTitular.get(vinculo.owner_profile_id);
      return emailVerificado ? [{ clienteId: vinculo.advertiser_business_id, emailVerificado }] : [];
    });
    const { reservas, emRevisao } = conciliarEventosDaMesa(eventos, destinos);

    for (const v of vinculos) {
      const pai = porNegocio.get(v.agency_business_id);
      const negocio = porNegocio.get(v.advertiser_business_id);
      if (!pai || !negocio || pai.profile_id !== v.owner_profile_id || !raizIds.includes(pai.id))
        return { status: "indisponivel" };
      const contexto = contextoDoAnuncianteVinculado(negocio, v.owner_profile_id, v, pai.name);
      if (!contexto) return { status: "indisponivel" };

      const respostas = respostasBasicas(negocio.onboarding);
      const briefing = lerBriefingDeTrafego(negocio.onboarding);
      const doc = documento(negocio.onboarding);
      const contatos = documento(documento(doc.respostas)._contatos_anunciante);
      const plataformas = contas.some(c => c.business_id === negocio.id && c.meta_connection_id) ? ["meta" as const] : [];
      const reserva = reservas.get(negocio.id);
      if (reserva) {
        const identidade = [gestorId, pai.id, negocio.id, fonte.calendarId, reserva.eventoId, reserva.inicio, reserva.fim];
        base.chavesDeReserva[negocio.id] = createHash("sha256").update(JSON.stringify(identidade)).digest("hex");
      }
      base.registros.push({ clienteId: negocio.id, agenciaId: pai.id, agencia: contexto.agencia, anunciante: contexto.anunciante,
        gestorId, plataformas, reuniao: reserva?.horario ?? null, reservaEmRevisao: emRevisao.has(negocio.id), briefing: {
          concluido: estadoDaConclusao(negocio).concluido,
          negocio: { descricao: respostas.descricao?.texto ?? "", praca: contexto.praca ?? "", publico: briefing.publico.texto ?? "",
            motivo: briefing.motivo.texto ?? "", resultado: briefing.resultado.texto ?? "",
            diferencial: briefing.diferencial.texto ?? "", prova: briefing.prova.texto ?? "" }, acessos: {},
        } });
      const instagram = typeof contatos.instagram_handle === "string" ? contatos.instagram_handle : "";
      base.fichas[negocio.id] = { nomeLegal: "", atividade: contexto.ramo ?? "", atividadeOutra: "",
        cidade: negocio.city ?? "", uf: "", site: typeof contatos.site_url === "string" ? contatos.site_url : "",
        instagram: instagram && !/^(?:@|https?:\/\/|(?:www\.)?instagram\.com\/)/i.test(instagram) ? `@${instagram}` : instagram };
    }
    try {
      const conclusoes = await lerTodasPaginasEmLotes(Object.values(base.chavesDeReserva), (lote, de, ate) =>
        admin.from("manager_access_meeting_completions").select("reservation_key")
          .eq("operator_profile_id", gestorId).in("reservation_key", lote).order("reservation_key").range(de, ate));
      if (!conclusoes) base.conclusoesDisponiveis = false;
      else {
        const realizadas = new Set(conclusoes.map(item => item.reservation_key));
        for (const registro of base.registros) {
          registro.reuniaoConcluida = realizadas.has(base.chavesDeReserva[registro.clienteId]);
        }
      }
    } catch {
      base.conclusoesDisponiveis = false;
    }
    return base;
  } catch (falha) {
    if (qa?.operadorId === gestorId && falha instanceof AutorizacaoGoogleExpirada) return { status: "conectar" };
    return { status: "indisponivel" };
  }
}

export type AgendamentoDoAnunciante =
  | { status: "aguardando_gestor" | "indisponivel" | "em_revisao" }
  | { status: "confirmado"; horario: string }
  | { status: "aberto"; url: string; codigo: string };

/** A sessão da agência fornece o negócio ativo antes de chamar esta leitura. */
export async function agendamentoDoAnunciante(agenciaId: string, clienteId: string, email: string): Promise<AgendamentoDoAnunciante> {
  if (!agendaDasAgenciasConfigurada() || !UUID_AGENCIA.test(agenciaId) || !UUID_AGENCIA.test(clienteId)
    || clienteId === agenciaId || !email.trim()) return { status: "indisponivel" };
  try {
    const { data, error } = await createAdminClient().from("manager_accounts").select("business_id,operator_profile_id")
      .eq("business_id", agenciaId).maybeSingle();
    if (error || (data && data.business_id !== agenciaId)) return { status: "indisponivel" };
    if (!data || !temAgendaDaMesa(data.operator_profile_id)) return { status: "aguardando_gestor" };
    const agenda = await agendaConfiguradaDoGestor(data.operator_profile_id);
    if (!agenda?.fonte || !agenda.url) return { status: "indisponivel" };

    const { reservas, emRevisao } = conciliarEventosDaMesa(await eventosDaAgenda(new Date(), agenda.fonte), [{ clienteId, emailVerificado: email }]);
    if (emRevisao.has(clienteId)) return { status: "em_revisao" };
    const reserva = reservas.get(clienteId);
    return reserva ? { status: "confirmado", horario: reserva.horario } : { status: "aberto", url: agenda.url, codigo: codigoDaReuniao(clienteId) };
  } catch {
    return { status: "indisponivel" };
  }
}
