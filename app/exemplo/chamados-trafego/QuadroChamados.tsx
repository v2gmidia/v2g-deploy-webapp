import { IconeMesa } from "@/components/gestor/mesa/elementos";
import dados from "./chamado-demonstracao.json";
import styles from "./quadro.module.css";

type Visao = "gestor" | "agencia";
const colunas = ["A fazer", "Em andamento", "Aguardando informação", "Concluído"];
const etapas: Record<string, string> = {
  abertura: "Seg, 14/12", andamento: "Qua, 16/12", conclusao: "Sex, 18/12", "sem-atualizacao": "Prazo sem retorno",
};

function rota(visao: Visao, etapa: string) {
  return `/exemplo/chamados-trafego?visao=${visao}&etapa=${etapa}`;
}

function dataBreve(dia: string) {
  return `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
}

export function QuadroChamados({ visao, etapa }: { visao: Visao; etapa?: string }) {
  const fase = dados.fases.find(f => f.etapa === etapa) ?? dados.fases[1]!;
  const { chamado, rascunhos } = fase;
  const codigo = `CH-${chamado.id.slice(0, 6).toUpperCase()}`;
  const rascunho = rascunhos.at(-1)!;
  const gestor = visao === "gestor";
  const prazoSemRetorno = fase.aviso.some(a => a.tipo === "prazo_chegou");

  return <div className={styles.raiz}>
    <header className={styles.cabecalho}>
      <div><h1>Chamados de tráfego pago</h1><p>{chamado.anunciante} <span aria-hidden="true">·</span> {dados.canal === "meta" ? "Meta Ads" : "Google Ads"}</p></div>
      <span className={styles.previa}>Prévia local · Dados fictícios</span>
    </header>

    <nav aria-label="Visão do chamado" className={styles.visoes}>
      <a href={rota("gestor", fase.etapa)} aria-current={gestor ? "page" : undefined}>Mesa do gestor</a>
      <a href={rota("agencia", fase.etapa)} aria-current={!gestor ? "page" : undefined}>App da agência</a>
    </nav>

    <div className={styles.simulacao}>
      <span>Etapa da simulação</span>
      <nav aria-label="Etapas da simulação">
        {dados.fases.map(f => <a key={f.etapa} href={rota(visao, f.etapa)} aria-current={f.etapa === fase.etapa ? "step" : undefined}>{etapas[f.etapa]}</a>)}
      </nav>
    </div>

    {gestor && <aside aria-label="Aviso interno do gestor" className={styles.aviso}>
      <IconeMesa nome="alerta" tamanho={20} />
      <div><strong>{prazoSemRetorno ? "Prazo de retorno sem atualização" : "Novo chamado atribuído"}</strong>
        <p>{prazoSemRetorno ? "A data combinada chegou. Registre o andamento e a próxima previsão." : `Aviso de abertura de ${dataBreve(dados.abertoEm)} para o gestor responsável.`}</p></div>
      <a href="#detalhe-do-chamado">Ver chamado <IconeMesa nome="seta" tamanho={16} /></a>
    </aside>}

    <section className={styles.quadro} aria-label="Quadro de chamados">
      {colunas.map(coluna => {
        const ativo = chamado.status === coluna;
        return <section key={coluna} className={styles.coluna} data-ativo={ativo} aria-label={coluna}>
          <h2>{coluna} <span>{ativo ? "1" : "0"}</span></h2>
          {ativo ? <a className={styles.cartao} href="#detalhe-do-chamado">
            <span className={styles.codigo}>{codigo}</span>
            <strong>{chamado.titulo}</strong>
            <span>{chamado.cartoes.length} {chamado.cartoes.length === 1 ? "cartão de ação" : "cartões de ação"}</span>
          </a> : <p className={styles.vazio}>Nenhum chamado</p>}
        </section>;
      })}
    </section>

    <div className={styles.inferior}>
      <section className={styles.detalhe} id="detalhe-do-chamado" tabIndex={-1} aria-labelledby="titulo-do-chamado">
        <span className={styles.codigo}>{codigo} <span aria-hidden="true">·</span> Aberto em {dataBreve(dados.abertoEm)}</span>
        <h2 id="titulo-do-chamado">{chamado.titulo}</h2>
        <dl className={styles.metadados}>
          <div><dt>Status</dt><dd>{chamado.status}</dd></div>
          <div><dt>Responsável</dt><dd>Gestor de exemplo</dd></div>
          {fase.retornoEm && <div><dt>Próximo retorno</dt><dd>{dataBreve(fase.retornoEm)}{prazoSemRetorno ? " · Prazo vencido" : ""}</dd></div>}
        </dl>
        <h3>{chamado.resultado ? "Resultado registrado" : "Próxima ação"}</h3>
        <p>{chamado.resultado ?? fase.proximoPasso}</p>
        {gestor && <details className={styles.origem}>
          <summary>{fase.evidencia ? "Ver evidência simulada" : "Ver trecho original"}</summary>
          <p>{fase.evidencia ?? fase.origem?.trecho}</p>
        </details>}
      </section>

      <section className={styles.rascunho} aria-labelledby="titulo-do-rascunho">
        <div className={styles.topoRascunho}>
          <h2 id="titulo-do-rascunho">Devolutiva do agente</h2>
          <span>Rascunho</span>
        </div>
        <p className={styles.autoria}>{rascunho.autoria} <span aria-hidden="true">·</span> Para a agência</p>
        <p className={styles.mensagem}>{rascunho.texto}</p>
        <div className={styles.rodapeRascunho}>Aguardando revisão <span aria-hidden="true">·</span> Envio desativado</div>
      </section>
    </div>
  </div>;
}
