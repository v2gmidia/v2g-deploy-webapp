"use client";

import { useRef, useState, useSyncExternalStore, useTransition } from "react";
import { Pill } from "@/components/ui/Pill";
import { normalizarInstagram, normalizarSite, type FichaAnunciante } from "@/lib/agencia/ficha-anunciante";
import { hojeNaAgenda, reunioesDaMesa } from "@/lib/agencia/agenda-da-mesa";
import {
  estadoDaImplantacao, NOME_PLATAFORMA, type RegistroDaImplantacao,
} from "@/lib/agencia/implantacao";
import styles from "./implantacoes-da-mesa.module.css";

export type FichaDaMesa = Pick<FichaAnunciante, "nomeLegal" | "atividade" | "atividadeOutra" | "cidade" | "uf" | "site" | "instagram">;

const FORMATO_REUNIAO = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const FORMATO_DIA = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function observarDia(avisar: () => void) {
  window.addEventListener("focus", avisar);
  document.addEventListener("visibilitychange", avisar);
  return () => {
    window.removeEventListener("focus", avisar);
    document.removeEventListener("visibilitychange", avisar);
  };
}

function dataDaReuniao(momento: string | null) {
  if (!momento) return null;
  // O valor da prévia já representa a hora de Brasília. UTC evita deslocá-la conforme o aparelho.
  const data = new Date(`${momento}Z`);
  return Number.isNaN(data.getTime()) ? null : FORMATO_REUNIAO.format(data);
}

function Campo({ nome, valor, destaque = false, href }: { nome: string; valor?: string | null; destaque?: boolean; href?: string | null }) {
  const resposta = valor?.trim();
  return <div className={destaque ? styles.destaque : undefined}>
    <dt>{nome}</dt>
    <dd className={resposta ? undefined : styles.pendente}>
      {href && resposta ? <a href={href} className={styles.valorLink} target="_blank" rel="noopener noreferrer">{resposta}</a> : resposta || "A confirmar"}
    </dd>
  </div>;
}

function Plataformas({ registro }: { registro: Pick<RegistroDaImplantacao, "plataformas"> }) {
  if (!registro.plataformas.length) return null;
  return <ul className={styles.plataformas} aria-label="Plataformas">
    {registro.plataformas.map(plataforma => <li key={plataforma}>{NOME_PLATAFORMA[plataforma]}</li>)}
  </ul>;
}

type PropsDaMesa<Id extends string | number> = {
  registros: readonly RegistroDaImplantacao<Id>[];
  gestorId: string;
  fichas: Partial<Record<Id, FichaDaMesa>>;
  hojeInicial: string;
  clienteInicial?: Id;
  voltarCarteira?: () => void;
  concluirReuniao?: (clienteId: Id, concluida: boolean) => void;
  conclusoesIndisponiveis?: boolean;
  chavesDeReserva?: Partial<Record<Id, string>>;
  salvarConclusao?: (clienteId: Id, chave: string, concluida: boolean) => Promise<{ erro?: string; ok?: boolean }>;
};

function ListaDeReunioes<Id extends string | number>({ registros, abrir, compacta = false, mostrarConclusao = false }: {
  registros: readonly RegistroDaImplantacao<Id>[];
  abrir: (clienteId: Id) => void;
  compacta?: boolean;
  mostrarConclusao?: boolean;
}) {
  return <ul className={styles.registros}>{registros.map(item => {
    const horario = compacta ? item.reuniao?.slice(11) : dataDaReuniao(item.reuniao);
    return <li key={item.clienteId}>
      <div className={styles.horario}>
        {horario && item.reuniao ? <time dateTime={item.reuniao}>{horario}</time> : <span>{estadoDaImplantacao(item)}</span>}
      </div>
      <div>
        <div className={styles.nomeDoAnunciante}>
          <h3>{item.anunciante}</h3>
          {mostrarConclusao && item.reuniaoConcluida && <Pill tone="ok">Realizada</Pill>}
        </div>
        <p>{item.agencia}</p>
        <Plataformas registro={item} />
      </div>
      <button type="button" className={styles.abrir} aria-label={`Abrir briefing de ${item.anunciante}`} onClick={() => abrir(item.clienteId)}>Abrir briefing</button>
    </li>;
  })}</ul>;
}

export function ImplantacoesDaMesa<Id extends string | number>({ registros, gestorId, fichas, hojeInicial,
  clienteInicial, voltarCarteira, concluirReuniao, conclusoesIndisponiveis, chavesDeReserva, salvarConclusao }: PropsDaMesa<Id>) {
  const [clienteAberto, setClienteAberto] = useState(clienteInicial);
  const [pendente, iniciarSalvamento] = useTransition();
  const [falha, setFalha] = useState<{ clienteId: Id; mensagem: string }>();
  const titulo = useRef<HTMLHeadingElement>(null);
  const hoje = useSyncExternalStore(observarDia, hojeNaAgenda, () => hojeInicial);
  const reunioes = reunioesDaMesa(registros, gestorId, hoje);
  const registro = registros.find(item => item.clienteId === clienteAberto && item.gestorId === gestorId);

  function abrir(clienteId?: Id) {
    setClienteAberto(clienteId);
    setFalha(undefined);
    requestAnimationFrame(() => titulo.current?.focus());
  }

  if (!registro) return <div className={styles.pagina}>
    {voltarCarteira ? <button type="button" className={styles.link} onClick={voltarCarteira}>Voltar à carteira da agência</button>
      : concluirReuniao && <a className={styles.link} href="/exemplo/vagas-agencia">Simular novo cadastro</a>}
    <h1 className={styles.titulo} tabIndex={-1} ref={titulo}>Reuniões de acesso</h1>
    <section aria-label="Agenda de hoje" className={styles.agenda}>
      <div className={styles.agendaResumo}>
        <div><h2>Hoje</h2><time dateTime={hoje}>{FORMATO_DIA.format(new Date(`${hoje}T00:00Z`))}</time></div>
        <p role="status"><span><strong>{reunioes.hoje.length}</strong> {reunioes.hoje.length === 1 ? "reunião marcada" : "reuniões marcadas"}</span>
          {!conclusoesIndisponiveis && (concluirReuniao || salvarConclusao) && <span><strong>{reunioes.aRealizar.length}</strong> a realizar</span>}</p>
      </div>
      {conclusoesIndisponiveis && <p className="form-warning" role="status">Não foi possível conferir quais reuniões já foram realizadas.</p>}
      {reunioes.aRealizar.length > 0 ? <ListaDeReunioes registros={reunioes.aRealizar} abrir={abrir} compacta />
        : <p className={styles.vazio}>{reunioes.hoje.length ? "Todas as reuniões de hoje foram realizadas." : "Nenhuma reunião marcada para hoje."}</p>}
      {reunioes.concluidas.length > 0 && <details className={styles.detalhes}>
        <summary>Realizadas hoje ({reunioes.concluidas.length})</summary>
        <ListaDeReunioes registros={reunioes.concluidas} abrir={abrir} compacta />
      </details>}
    </section>
    {reunioes.outros.length > 0 && <details className={styles.detalhes}>
      <summary>Outros briefings ({reunioes.outros.length})</summary>
      <ListaDeReunioes registros={reunioes.outros} abrir={abrir} mostrarConclusao={!conclusoesIndisponiveis} />
    </details>}
  </div>;

  const ficha = fichas[registro.clienteId];
  const momento = dataDaReuniao(registro.reuniao);
  const { negocio, acessos } = registro.briefing;
  const site = normalizarSite(ficha?.site ?? "");
  const instagram = normalizarInstagram(ficha?.instagram ?? "");
  const paginaMeta = normalizarSite(acessos.metaPagina ?? "");
  const linkDaPagina = paginaMeta && /(^|\.)facebook\.com$/.test(new URL(paginaMeta).hostname) ? paginaMeta : null;
  const podeConcluir = registro.reuniao && registro.reuniao.slice(0, 10) <= hoje;
  const chave = chavesDeReserva?.[registro.clienteId];

  function atualizarConclusao() {
    if (!registro) return;
    const { clienteId, reuniaoConcluida } = registro;
    if (concluirReuniao) {
      concluirReuniao(clienteId, !reuniaoConcluida);
    } else if (salvarConclusao && chave) {
      setFalha(undefined);
      iniciarSalvamento(async () => {
        try {
          const resultado = await salvarConclusao(clienteId, chave, !reuniaoConcluida);
          if (resultado.erro) setFalha({ clienteId, mensagem: resultado.erro });
        } catch {
          setFalha({ clienteId, mensagem: "Não foi possível salvar. Tente novamente." });
        }
      });
    }
  }

  return <article className={styles.pagina}>
    <button type="button" className={styles.link} onClick={() => abrir()}>← Voltar às reuniões</button>
    <header className={styles.cabecalho}>
      <div>
        <h1 className={styles.titulo} tabIndex={-1} ref={titulo}>{registro.anunciante}</h1>
        <p>{registro.agencia}</p>
      </div>
      <Plataformas registro={registro} />
    </header>

    <div className={styles.resumo} aria-label="Reunião de acesso">
      <div><h2>Reunião de acesso</h2><p>{momento && registro.reuniao ? <time dateTime={registro.reuniao}>{momento}</time>
        : registro.reservaEmRevisao ? "Conferir reserva no Google Agenda" : "Sem horário confirmado"}</p></div>
      {podeConcluir && !conclusoesIndisponiveis && (concluirReuniao || (salvarConclusao && chave)) && <div className={styles.conclusao}>
        {registro.reuniaoConcluida && <span role="status">Realizada</span>}
        <button type="button" className={styles.abrir} disabled={pendente} onClick={atualizarConclusao}>
          {pendente ? "Salvando…" : registro.reuniaoConcluida ? "Desfazer conclusão" : "Marcar como realizada"}
        </button>
        {falha?.clienteId === registro.clienteId && <p className="form-error" role="alert">{falha.mensagem}</p>}
      </div>}
    </div>

    <div className={styles.emDuasColunas}>
      <section className={styles.painel} aria-label="Negócio">
        <h2>Negócio</h2>
        {(site || instagram) && <div className={styles.atalhos} aria-label="Links do anunciante">
          {site && <a className={styles.abrir} href={site} target="_blank" rel="noopener noreferrer">Abrir site</a>}
          {instagram && <a className={styles.abrir} href={instagram} target="_blank" rel="noopener noreferrer">Abrir Instagram</a>}
        </div>}
        <dl className={styles.campos}>
          <Campo nome="O que vende" valor={negocio.descricao} destaque />
          <Campo nome="Região atendida" valor={negocio.praca} />
          <Campo nome="Público" valor={negocio.publico} />
          <Campo nome="Ramo de atividade" valor={ficha?.atividadeOutra || ficha?.atividade} />
          <Campo nome="Cidade da empresa" valor={ficha && [ficha.cidade, ficha.uf].filter(Boolean).join(", ")} />
          {ficha?.nomeLegal && <Campo nome="Nome legal" valor={ficha.nomeLegal} />}
        </dl>
      </section>
      <section className={styles.painel} aria-label="Contato para liberar acessos">
        <h2>Contato para liberar acessos</h2>
        <dl className={styles.campos}>
          <Campo nome="Nome" valor={acessos.responsavelNome} />
          <Campo nome="E-mail profissional" valor={acessos.responsavelEmail} />
          {acessos.responsavel?.trim() && <Campo nome="Contato informado anteriormente" valor={acessos.responsavel} destaque />}
        </dl>
        <dl className={`${styles.campos} ${styles.complemento}`}>
          <Campo nome="Para onde vão os contatos" valor={acessos.destino} />
          <Campo nome="Verba de mídia estimada" valor={acessos.verba} />
        </dl>
      </section>
    </div>

    <section className={styles.acessos} aria-label="Acessos por plataforma">
      <h2>Acessos por plataforma</h2>
      <div className={styles.emDuasColunas}>
        {registro.plataformas.map(plataforma => <section className={styles.painel} aria-label={NOME_PLATAFORMA[plataforma]} key={plataforma}>
          <h3>{NOME_PLATAFORMA[plataforma]}</h3>
          {plataforma === "meta" ? <dl className={styles.campos}>
            <Campo nome="ID da conta de anúncios" valor={acessos.metaConta} />
            <Campo nome="Quem controla os ativos" valor={acessos.metaSituacao} />
            <Campo nome="ID do portfólio empresarial" valor={acessos.metaPortfolio} />
            <Campo nome="Página do Facebook" valor={linkDaPagina ? "Abrir página" : acessos.metaPagina} href={linkDaPagina} />
            <Campo nome="ID do pixel ou conjunto de dados" valor={acessos.metaPixel} />
          </dl> : <dl className={styles.campos}>
            <Campo nome="ID da conta de anúncios" valor={acessos.googleConta} />
            <Campo nome="Quem controla os ativos" valor={acessos.googleSituacao} />
            <Campo nome="IDs do GA4 e Tag Manager" valor={acessos.googleTag} />
          </dl>}
        </section>)}
      </div>
    </section>

    <section className={styles.painel} aria-label="Contexto da campanha">
      <h2>Contexto da campanha</h2>
      <dl className={styles.campos}>
        <Campo nome="Motivo da compra" valor={negocio.motivo} />
        <Campo nome="Resultado para o comprador" valor={negocio.resultado} />
        <Campo nome="Diferencial" valor={negocio.diferencial} />
        <Campo nome="Materiais e depoimentos" valor={negocio.prova} />
      </dl>
    </section>
  </article>;
}
