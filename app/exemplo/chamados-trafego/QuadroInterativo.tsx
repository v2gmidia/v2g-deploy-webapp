"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { statusEditaveis, type CartaoManual, type LoteDeCartoes, type Status, type Visao } from "./contrato-local";
import { ImportarTranscricao } from "./ImportarTranscricao";
import styles from "./quadro.module.css";

type Resposta = { cartoes?: CartaoManual[]; selecionado?: string; repetido?: boolean; erro?: string;
  lote?: LoteDeCartoes; adicionados?: number; repetidos?: number };
type Acao = (corpo: Record<string, unknown>) => Promise<Resposta>;
const codigo = (id: string) => `CH-${id.slice(0, 6).toUpperCase()}`;
const dataCurta = (data: string) => `${data.slice(8, 10)}/${data.slice(5, 7)}/${data.slice(0, 4)}`;
const dataConclusao = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short" });
const coresDasColunas: Record<Status, string> = { "A fazer": "novo", "Em andamento": "ativo", "Aguardando informação": "espera", "Concluído": "final" };
const tipoArraste = "application/x-v2g-cartao-local";

async function lerResposta(resposta: Response): Promise<Resposta> {
  if (!resposta.headers.get("content-type")?.includes("application/json")) throw new Error("O quadro local está indisponível. Recarregue a página.");
  const dados: Resposta = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro ?? "Não foi possível concluir a ação local.");
  return dados;
}

export function QuadroInterativo({ visao, teste, iniciarImportacao = false }: { visao: Visao; teste: string; iniciarImportacao?: boolean }) {
  const [cartoes, setCartoes] = useState<CartaoManual[] | null>(null);
  const [erro, setErro] = useState("");
  const [retorno, setRetorno] = useState("");
  const [selecionado, selecionar] = useState<string | null>(null);
  const [criando, setCriando] = useState(false);
  const [importandoArquivo, setImportandoArquivo] = useState(iniciarImportacao);
  const [editando, setEditando] = useState(false);
  const [concluindo, setConcluindo] = useState<CartaoManual | null>(null);
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [colunaAlvo, setColunaAlvo] = useState<Status | null>(null);
  const [movendo, setMovendo] = useState(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const arraste = useRef<CartaoManual | null>(null);
  const movimento = useRef(false);
  const focoEdicao = useRef<HTMLHeadingElement>(null);
  const canal = useRef<BroadcastChannel | null>(null);
  const sequencia = useRef(0);
  const endpoint = `/exemplo/chamados-trafego/local?teste=${encodeURIComponent(teste)}&visao=${visao}`;
  const gestor = visao === "gestor";

  const recarregar = useCallback(async () => {
    const pedido = ++sequencia.current;
    try {
      const dados = await lerResposta(await fetch(endpoint, { cache: "no-store" }));
      if (pedido !== sequencia.current) return;
      setCartoes(dados.cartoes ?? []);
      setErro("");
    } catch (falha) {
      if (pedido === sequencia.current) setErro(falha instanceof Error ? falha.message : "Falha ao carregar o quadro.");
    }
  }, [endpoint]);

  useEffect(() => {
    void recarregar();
    const atualizar = () => { void recarregar(); };
    if (typeof BroadcastChannel !== "undefined") {
      canal.current = new BroadcastChannel(`v2g-quadro-manual:${teste}`);
      canal.current.addEventListener("message", atualizar);
    }
    window.addEventListener("focus", atualizar);
    return () => {
      ++sequencia.current;
      canal.current?.close();
      canal.current = null;
      window.removeEventListener("focus", atualizar);
    };
  }, [recarregar, teste]);

  const agir: Acao = async corpo => {
    const resposta = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo),
    });
    if (resposta.status === 409) void recarregar();
    const dados = await lerResposta(resposta);
    if (dados.cartoes) {
      ++sequencia.current;
      setCartoes(dados.cartoes);
      setErro("");
      if (dados.selecionado) selecionar(dados.selecionado);
      canal.current?.postMessage("atualizar-quadro");
    }
    return dados;
  };

  const ativos = cartoes?.filter(c => c.status !== "Concluído") ?? [];
  const concluidos = (cartoes ?? []).filter(c => c.status === "Concluído").reverse()
    .sort((a, b) => (b.concluidoEm ?? "").localeCompare(a.concluidoEm ?? ""));
  const escolhido = (historicoAberto ? cartoes : ativos)?.find(c => c.id === selecionado) ?? ativos.at(-1);
  useEffect(() => {
    if (editando) focoEdicao.current?.focus();
  }, [editando, escolhido?.id]);

  function escolherCartao(id: string) {
    selecionar(id);
    setEditando(false);
  }

  function limparArraste() {
    arraste.current = null;
    setArrastando(null);
    setColunaAlvo(null);
  }

  async function mover(cartao: CartaoManual, destino: Status) {
    if (!gestor || movimento.current || destino === cartao.status) return;
    escolherCartao(cartao.id);
    setRetorno("");
    setErro("");
    if (destino === "Concluído") {
      setConcluindo(cartao);
      return;
    }
    movimento.current = true;
    setMovendo(true);
    try {
      await agir({ acao: "mover", id: cartao.id, revisao: cartao.revisao, status: destino });
      setRetorno(`Cartão movido para ${destino}.`);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível mover o cartão.");
    } finally {
      movimento.current = false;
      setMovendo(false);
    }
  }

  function iniciarArraste(evento: DragEvent<HTMLElement>, cartao: CartaoManual) {
    if (!gestor || movimento.current) { evento.preventDefault(); return; }
    evento.dataTransfer.effectAllowed = "move";
    evento.dataTransfer.setData(tipoArraste, cartao.id);
    arraste.current = cartao;
    setArrastando(cartao.id);
  }

  function aceitarArraste(evento: DragEvent<HTMLElement>, etapa: Status) {
    if (!gestor || !arraste.current || arraste.current.status === etapa) return;
    evento.preventDefault();
    evento.dataTransfer.dropEffect = "move";
    setColunaAlvo(etapa);
  }

  function soltarCartao(evento: DragEvent<HTMLElement>, etapa: Status) {
    const id = evento.dataTransfer.getData(tipoArraste) || arraste.current?.id;
    const cartao = ativos.find(c => c.id === id);
    evento.preventDefault();
    limparArraste();
    if (cartao) void mover(cartao, etapa);
  }

  function sairDaColuna(evento: DragEvent<HTMLElement>, etapa: Status) {
    const destino = evento.relatedTarget;
    if (!(destino instanceof Node) || !evento.currentTarget.contains(destino)) setColunaAlvo(atual => atual === etapa ? null : atual);
  }

  return <div className={styles.raiz}>
    <header className={styles.cabecalho}>
      <div><h1>Chamados de tráfego pago</h1></div>
      <span className={styles.previa}>Teste local</span>
    </header>
    <nav aria-label="Visão do chamado" className={styles.visoes}>
      <a href={`?visao=gestor&teste=${teste}`} aria-current={gestor ? "page" : undefined}>Mesa do gestor</a>
      <a href={`?visao=agencia&teste=${teste}`} aria-current={!gestor ? "page" : undefined}>App da agência</a>
    </nav>
    <div className={styles.barraManual}>
      <p>{gestor ? "Arraste os cartões entre colunas ou use Mover no detalhe do cartão." : "Acompanhe os cartões e prazos que o gestor registrou."}</p>
      {gestor && cartoes && !criando && !importandoArquivo && <div className={styles.acoesFormulario}>
        <button type="button" className={styles.primario} onClick={() => { setRetorno(""); setImportandoArquivo(true); }}>Importar arquivo</button>
        <button type="button" className={styles.secundario} onClick={() => { setRetorno(""); setCriando(true); }}>Adicionar cartão</button>
      </div>}
    </div>
    {retorno && <p className="form-notice" role="status">{retorno}</p>}
    {erro && <p className="form-error" role="alert">{erro} {!cartoes && <button type="button" onClick={recarregar}>Tentar novamente</button>}</p>}
    {!cartoes && !erro && <p role="status">Carregando o quadro local…</p>}
    {gestor && criando && <NovoCartao agir={agir} cancelar={() => setCriando(false)} salvo={repetido => {
      setCriando(false); setEditando(false); setRetorno(repetido ? "Este cartão já está no quadro." : "Cartão adicionado em A fazer.");
    }} />}
    {gestor && importandoArquivo && <ImportarTranscricao agir={agir} fechar={() => setImportandoArquivo(false)} concluido={(adicionados, repetidos) => {
      setImportandoArquivo(false); setEditando(false);
      const mensagem = adicionados === 1 ? "1 cartão adicionado ao quadro." : `${adicionados} cartões adicionados ao quadro.`;
      setRetorno(!adicionados && repetidos ? "Os cartões selecionados já estão no quadro." : repetidos ? `${mensagem} Os cartões repetidos foram ignorados.` : mensagem);
    }} />}

    {gestor && !!ativos.length && <div className={styles.alvoConclusao} data-alvo={colunaAlvo === "Concluído"}
      onDragOver={e => aceitarArraste(e, "Concluído")} onDragLeave={e => sairDaColuna(e, "Concluído")}
      onDrop={e => soltarCartao(e, "Concluído")}>
      <strong>Concluir cartão</strong><span>Solte aqui para registrar a conclusão.</span>
    </div>}

    {cartoes && <section className={`${styles.quadro} ${styles.kanban}`} aria-label="Quadro de chamados" aria-busy={movendo}>
      {statusEditaveis.filter(etapa => etapa !== "Concluído").map(etapa => {
        const nestaEtapa = ativos.filter(c => c.status === etapa);
        return <section key={etapa} className={styles.coluna} data-cor={coresDasColunas[etapa]} data-alvo={colunaAlvo === etapa} aria-label={etapa}
          onDragOver={gestor ? e => aceitarArraste(e, etapa) : undefined}
          onDragLeave={gestor ? e => sairDaColuna(e, etapa) : undefined}
          onDrop={gestor ? e => soltarCartao(e, etapa) : undefined}>
          <h2><i aria-hidden="true" />{etapa}<span aria-label={`${nestaEtapa.length} cartões`}>{nestaEtapa.length}</span></h2>
          <div className={styles.pilhaCartoes}>
            {nestaEtapa.map(c => <article key={c.id} className={styles.itemKanban} data-arrastando={arrastando === c.id}>
              <button type="button" className={styles.cartao} aria-pressed={c.id === escolhido?.id} onClick={() => escolherCartao(c.id)}
                draggable={gestor && !movendo} onDragStart={gestor ? e => iniciarArraste(e, c) : undefined} onDragEnd={gestor ? limparArraste : undefined}>
                <span className={styles.linhaCodigo}><span className={styles.codigo}>{codigo(c.id)}</span>{gestor && <i className={styles.alca} aria-hidden="true" />}</span>
                {c.anunciante && <span className={styles.anuncianteCartao}>{c.anunciante}</span>}
                <strong>{c.titulo}</strong>
                <span className={styles.rodapeCartao}><span>{c.responsavel}</span>{c.prazo ? <time dateTime={c.prazo}>Prazo {dataCurta(c.prazo)}</time> : <span>Sem prazo</span>}</span>
              </button>
            </article>)}
            {!nestaEtapa.length && <p className={styles.vazio}>{colunaAlvo === etapa ? "Solte o cartão aqui" : "Nenhum cartão"}</p>}
          </div>
        </section>;
      })}
    </section>}

    {cartoes && <section className={styles.areaHistorico} aria-label="Histórico e conclusão">
      <details className={styles.historico} open={historicoAberto} onToggle={e => setHistoricoAberto(e.currentTarget.open)}>
        <summary>Histórico de concluídos <span aria-label={`${concluidos.length} cartões concluídos`}>{concluidos.length}</span></summary>
        {!concluidos.length ? <p className={styles.vazio}>Nenhum cartão concluído.</p> : <ul>
          {concluidos.map(c => <li key={c.id}><button type="button" className={styles.linhaHistorico} aria-pressed={c.id === escolhido?.id} onClick={() => escolherCartao(c.id)}>
            <span><strong>{c.titulo}</strong><small>{[codigo(c.id), c.anunciante, c.responsavel].filter(Boolean).join(" · ")}</small></span>
            {c.concluidoEm && <time dateTime={c.concluidoEm}>{dataConclusao.format(new Date(c.concluidoEm))}</time>}
          </button></li>)}
        </ul>}
      </details>
    </section>}

    {escolhido && <section className={`${styles.detalhe} ${styles.detalheManual}`} aria-labelledby="titulo-chamado-local">
      <span className={styles.codigo}>{codigo(escolhido.id)}</span>
      <div className={styles.cabecalhoFormulario}>
        <h2 id="titulo-chamado-local" ref={focoEdicao} tabIndex={-1}>{escolhido.titulo}</h2>
        {gestor && !editando && <div className={styles.opcoesCartao}>
          <details className={styles.mover} key={`${escolhido.id}:${escolhido.revisao}`}>
            <summary className={styles.secundario}>Mover</summary>
            <ul>{statusEditaveis.filter(s => s !== escolhido.status).map(s => <li key={s}><button type="button" disabled={movendo} onClick={e => {
              const menu = e.currentTarget.closest("details");
              if (menu) menu.open = false;
              void mover(escolhido, s);
            }}>{s}</button></li>)}</ul>
          </details>
          <button type="button" className={styles.secundario} onClick={() => { setRetorno(""); setEditando(true); }}>Atualizar cartão</button>
        </div>}
      </div>
      <dl className={styles.metadados}>
        <div><dt>Status</dt><dd>{escolhido.status}</dd></div>
        {escolhido.anunciante && <div><dt>Anunciante</dt><dd>{escolhido.anunciante}</dd></div>}
        <div><dt>Responsável</dt><dd>{escolhido.responsavel}</dd></div>
        <div><dt>Prazo</dt><dd>{escolhido.prazo ? dataCurta(escolhido.prazo) : "Sem prazo"}</dd></div>
        {escolhido.concluidoEm && <div><dt>Concluído em</dt><dd>{dataConclusao.format(new Date(escolhido.concluidoEm))}</dd></div>}
      </dl>
      <h3>Ação registrada</h3><p>{escolhido.descricao}</p>
      {escolhido.atualizacao && <div className={styles.atualizacaoManual}><h3>Atualização do gestor</h3><p>{escolhido.atualizacao}</p></div>}
      {gestor && escolhido.origem && <details className={styles.origem}>
        <summary>{escolhido.anunciante ? "Referências do arquivo" : `Ver trecho original · ${escolhido.origem.fonte === "meet" ? "Google Meet" : "WhatsApp"}`}</summary><p>{escolhido.origem.trecho}</p>
      </details>}
      {gestor && escolhido.evidencia && <details className={styles.origem}><summary>Ver evidência</summary><p>{escolhido.evidencia}</p></details>}
      {gestor && !!escolhido.conclusoesAnteriores?.length && <details className={styles.origem}><summary>Conclusões anteriores</summary>
        <ul>{escolhido.conclusoesAnteriores.map((c, i) => <li key={i}>
          <p>{c.quando ? dataConclusao.format(new Date(c.quando)) : "Data não registrada"}</p>
          {c.atualizacao && <p>{c.atualizacao}</p>}<p>{c.evidencia}</p>
        </li>)}</ul>
      </details>}
      {gestor && editando && <AtualizarCartao key={`${escolhido.id}:${escolhido.revisao}`} cartao={escolhido} agir={agir} cancelar={() => setEditando(false)} salvo={() => {
        setEditando(false); setRetorno("Atualização registrada no quadro local.");
      }} />}
    </section>}
    {gestor && concluindo && <ConcluirCartao cartao={concluindo} agir={agir} cancelar={() => setConcluindo(null)} salvo={() => {
      setConcluindo(null); setHistoricoAberto(true); setRetorno("Cartão concluído e movido para o histórico.");
    }} />}
  </div>;
}

function useEnvio(agir: Acao) {
  const [pendente, setPendente] = useState(false);
  const [erro, setErro] = useState("");
  const emCurso = useRef(false);
  async function enviar(e: FormEvent<HTMLFormElement>, dados: object, depois: (r: Resposta) => void) {
    e.preventDefault();
    if (emCurso.current) return;
    const campos = Object.fromEntries(new FormData(e.currentTarget));
    emCurso.current = true;
    setPendente(true);
    setErro("");
    try { depois(await agir({ ...campos, ...dados })); }
    catch (falha) { setErro(falha instanceof Error ? falha.message : "Falha ao salvar no quadro local."); }
    finally { emCurso.current = false; setPendente(false); }
  }
  return { pendente, erro, enviar };
}

function NovoCartao({ agir, cancelar, salvo }: { agir: Acao; cancelar: () => void; salvo: (repetido: boolean) => void }) {
  const { pendente, erro, enviar } = useEnvio(agir);
  return <form className={`${styles.detalhe} ${styles.formAgencia} ${styles.formCompacto}`} onSubmit={e => enviar(e, { acao: "criar" }, r => salvo(r.repetido === true))}>
    <h2>Novo cartão</h2>
    <fieldset className={styles.camposManuais} disabled={pendente}>
      <label>Título<input name="titulo" maxLength={120} required /></label>
      <label>O que precisa ser feito<textarea name="descricao" rows={2} maxLength={800} required /></label>
      <details className={styles.opcoesManuais}>
        <summary>Prazo e referência</summary>
        <div className={styles.camposLadoALado}>
          <label>Prazo<input type="date" name="prazo" /></label>
          <label>Origem<select name="fonte"><option value="whatsapp">WhatsApp</option><option value="meet">Google Meet</option></select></label>
        </div>
        <label>Trecho original <small>Só o gestor vê.</small><textarea name="trecho" rows={2} maxLength={8000} /></label>
      </details>
    </fieldset>
    <div className={styles.acoesFormulario}><button type="submit" className={styles.primario} disabled={pendente}>{pendente ? "Salvando…" : "Salvar cartão"}</button>
      <button type="button" className={styles.secundario} onClick={cancelar} disabled={pendente}>Cancelar</button></div>
    {erro && <p className="form-error" role="alert">{erro}</p>}
  </form>;
}

function ConcluirCartao({ cartao, agir, cancelar, salvo }: { cartao: CartaoManual; agir: Acao; cancelar: () => void; salvo: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const { pendente, erro, enviar } = useEnvio(agir);
  useEffect(() => {
    const aberto = dialogo.current;
    aberto?.showModal();
    return () => aberto?.close();
  }, []);
  return <dialog ref={dialogo} className={styles.dialogoConclusao} aria-labelledby="titulo-conclusao" onCancel={e => {
    e.preventDefault();
    if (!pendente) cancelar();
  }}>
    <form className={`${styles.formMesa} ${styles.formConclusao}`} onSubmit={e => enviar(e, {
      acao: "atualizar", id: cartao.id, revisao: cartao.revisao, status: "Concluído", prazo: cartao.prazo ?? "",
    }, salvo)}>
      <h2 id="titulo-conclusao">Concluir cartão</h2>
      <p>{cartao.titulo}</p>
      <fieldset className={styles.camposManuais} disabled={pendente}>
        <label>O que foi feito <small>A agência vê esta atualização.</small><textarea name="atualizacao" rows={2} maxLength={800} defaultValue={cartao.atualizacao ?? ""} required /></label>
        <label>Evidência interna <small>Só o gestor vê.</small><input name="evidencia" maxLength={400} required /></label>
      </fieldset>
      {erro && <p className="form-error" role="alert">{erro}</p>}
      <div className={styles.acoesFormulario}>
        <button type="submit" className={styles.primario} disabled={pendente}>{pendente ? "Concluindo…" : "Concluir e arquivar"}</button>
        <button type="button" className={styles.secundario} disabled={pendente} onClick={cancelar}>Cancelar</button>
      </div>
    </form>
  </dialog>;
}

function AtualizarCartao({ cartao, agir, cancelar, salvo }: { cartao: CartaoManual; agir: Acao; cancelar: () => void; salvo: () => void }) {
  const [status, setStatus] = useState<Status>(cartao.status);
  const { pendente, erro, enviar } = useEnvio(agir);
  return <form className={styles.formMesa} onSubmit={e => enviar(e, { acao: "atualizar", id: cartao.id, revisao: cartao.revisao }, salvo)}>
    <h3>Atualizar cartão</h3>
    <fieldset className={styles.camposManuais} disabled={pendente}>
      <div className={styles.camposLadoALado}>
        <label>Novo status<select name="status" value={status} onChange={e => setStatus(e.target.value as Status)}>{statusEditaveis.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Prazo<input type="date" name="prazo" defaultValue={cartao.prazo ?? ""} /></label>
      </div>
      <label>Atualização para a agência<textarea name="atualizacao" rows={2} maxLength={800} defaultValue={cartao.atualizacao ?? ""} required /></label>
      {status === "Concluído" && <label>Evidência interna<input name="evidencia" maxLength={400} defaultValue={cartao.evidencia ?? ""} required /></label>}
    </fieldset>
    <div className={styles.acoesFormulario}><button type="submit" className={styles.primario} disabled={pendente}>{pendente ? "Salvando…" : "Salvar atualização"}</button>
      <button type="button" className={styles.secundario} onClick={cancelar} disabled={pendente}>Cancelar</button></div>
    {erro && <p role="alert" className="form-error">{erro}</p>}
  </form>;
}
