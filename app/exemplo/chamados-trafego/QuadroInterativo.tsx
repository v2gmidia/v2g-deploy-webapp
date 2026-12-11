"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { statusEditaveis, type CartaoManual, type LoteDeCartoes, type Status, type Visao } from "./contrato-local";
import { ImportarTranscricao } from "./ImportarTranscricao";
import { desfechos, devolutivas, type Desfecho } from "./devolutiva";
import styles from "./quadro.module.css";

type Resposta = { cartoes?: CartaoManual[]; selecionado?: string; repetido?: boolean; erro?: string;
  devolutiva?: { texto: string; geradoPorIa: boolean };
  lote?: LoteDeCartoes; adicionados?: number; repetidos?: number };
type Acao = (corpo: Record<string, unknown>) => Promise<Resposta>;
type DestinoArraste = { etapa: Status; antesDe: string | null };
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
  const [concluindo, setConcluindo] = useState<CartaoManual | null>(null);
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [destinoArraste, setDestinoArraste] = useState<DestinoArraste | null>(null);
  const [movendo, setMovendo] = useState(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const arraste = useRef<CartaoManual | null>(null);
  const movimento = useRef(false);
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
      canal.current?.postMessage("atualizar-quadro");
    }
    return dados;
  };

  const ativos = cartoes?.filter(c => c.status !== "Concluído") ?? [];
  const concluidos = (cartoes ?? []).filter(c => c.status === "Concluído").reverse()
    .sort((a, b) => (b.concluidoEm ?? "").localeCompare(a.concluidoEm ?? ""));
  const escolhido = cartoes?.find(c => c.id === selecionado);

  function escolherCartao(id: string) {
    setRetorno("");
    setErro("");
    selecionar(id);
  }

  function limparArraste() {
    arraste.current = null;
    setArrastando(null);
    setDestinoArraste(null);
  }

  async function mover(cartao: CartaoManual, destino: Status, antesDe: string | null = null) {
    if (!gestor || movimento.current) return;
    setRetorno("");
    setErro("");
    if (destino === "Concluído") {
      setConcluindo(cartao);
      return;
    }
    movimento.current = true;
    setMovendo(true);
    try {
      const resposta = await agir({ acao: "mover", id: cartao.id, revisao: cartao.revisao, status: destino, antesDe });
      if (destino !== cartao.status) setRetorno(`Cartão movido para ${destino}.`);
      else if (resposta.cartoes?.find(c => c.id === cartao.id)?.revisao !== cartao.revisao) setRetorno("Posição do cartão atualizada.");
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

  function calcularDestino(evento: DragEvent<HTMLElement>, etapa: Status, id?: string): DestinoArraste {
    if (etapa === "Concluído") return { etapa, antesDe: null };
    const itens = evento.currentTarget.querySelectorAll<HTMLElement>("[data-cartao-id]");
    for (const item of itens) {
      if (item.dataset.cartaoId === id) continue;
      const { top, height } = item.getBoundingClientRect();
      if (evento.clientY < top + height / 2) return { etapa, antesDe: item.dataset.cartaoId ?? null };
    }
    return { etapa, antesDe: null };
  }

  function aceitarArraste(evento: DragEvent<HTMLElement>, etapa: Status) {
    if (!gestor || movimento.current || !evento.dataTransfer.types.includes(tipoArraste)) return;
    evento.preventDefault();
    evento.dataTransfer.dropEffect = "move";
    const destino = calcularDestino(evento, etapa, arraste.current?.id);
    setDestinoArraste(atual => atual?.etapa === etapa && atual.antesDe === destino.antesDe ? atual : destino);
  }

  function soltarCartao(evento: DragEvent<HTMLElement>, etapa: Status) {
    if (!gestor || !evento.dataTransfer.types.includes(tipoArraste)) return;
    evento.preventDefault();
    const id = evento.dataTransfer.getData(tipoArraste);
    const cartao = arraste.current;
    const { antesDe } = calcularDestino(evento, etapa, id);
    limparArraste();
    if (cartao && cartao.id === id) void mover(cartao, etapa, antesDe);
  }

  function sairDaColuna(evento: DragEvent<HTMLElement>, etapa: Status) {
    const destino = evento.relatedTarget;
    if (!(destino instanceof Node) || !evento.currentTarget.contains(destino)) setDestinoArraste(atual => atual?.etapa === etapa ? null : atual);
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
      <p>{gestor ? "Arraste para mudar a ordem ou a coluna. Use Mover no detalhe do cartão para mudar a etapa." : "Acompanhe os cartões e prazos que o gestor registrou."}</p>
      {gestor && cartoes && !criando && !importandoArquivo && <div className={styles.acoesFormulario}>
        <button type="button" className={styles.primario} onClick={() => { setRetorno(""); setImportandoArquivo(true); }}>Importar arquivo</button>
        <button type="button" className={styles.secundario} onClick={() => { setRetorno(""); setCriando(true); }}>Adicionar cartão</button>
      </div>}
    </div>
    {!escolhido && retorno && <p className="form-notice" role="status">{retorno}</p>}
    {!escolhido && erro && <p className="form-error" role="alert">{erro} {!cartoes && <button type="button" onClick={recarregar}>Tentar novamente</button>}</p>}
    {!cartoes && !erro && <p role="status">Carregando o quadro local…</p>}
    {gestor && criando && <NovoCartao agir={agir} cancelar={() => setCriando(false)} salvo={repetido => {
      setCriando(false); setRetorno(repetido ? "Este cartão já está no quadro." : "Cartão adicionado em A fazer.");
    }} />}
    {gestor && importandoArquivo && <ImportarTranscricao agir={agir} fechar={() => setImportandoArquivo(false)} concluido={(adicionados, repetidos) => {
      setImportandoArquivo(false);
      const mensagem = adicionados === 1 ? "1 cartão adicionado ao quadro." : `${adicionados} cartões adicionados ao quadro.`;
      setRetorno(!adicionados && repetidos ? "Os cartões selecionados já estão no quadro." : repetidos ? `${mensagem} Os cartões repetidos foram ignorados.` : mensagem);
    }} />}

    {gestor && !!ativos.length && <div className={styles.alvoConclusao} data-alvo={destinoArraste?.etapa === "Concluído"}
      onDragEnter={e => aceitarArraste(e, "Concluído")}
      onDragOver={e => aceitarArraste(e, "Concluído")} onDragLeave={e => sairDaColuna(e, "Concluído")}
      onDrop={e => soltarCartao(e, "Concluído")}>
      <strong>Concluir cartão</strong><span>Solte aqui para registrar a conclusão.</span>
    </div>}

    {cartoes && <section className={`${styles.quadro} ${styles.kanban}`} aria-label="Quadro de chamados" aria-busy={movendo}>
      {statusEditaveis.filter(etapa => etapa !== "Concluído").map(etapa => {
        const nestaEtapa = ativos.filter(c => c.status === etapa);
        const alvo = destinoArraste?.etapa === etapa ? destinoArraste : null;
        return <section key={etapa} className={styles.coluna} data-cor={coresDasColunas[etapa]} data-alvo={!!alvo} aria-label={etapa}
          onDragEnter={gestor ? e => aceitarArraste(e, etapa) : undefined}
          onDragOver={gestor ? e => aceitarArraste(e, etapa) : undefined}
          onDragLeave={gestor ? e => sairDaColuna(e, etapa) : undefined}
          onDrop={gestor ? e => soltarCartao(e, etapa) : undefined}>
          <h2><i aria-hidden="true" />{etapa}<span aria-label={`${nestaEtapa.length} cartões`}>{nestaEtapa.length}</span></h2>
          <div className={styles.pilhaCartoes} data-inserir-no-fim={!!alvo && alvo.antesDe === null && !!nestaEtapa.length}>
            {nestaEtapa.map(c => <article key={c.id} className={styles.itemKanban} data-cartao-id={c.id}
              data-inserir-antes={alvo?.antesDe === c.id} data-arrastando={arrastando === c.id}>
              <button type="button" className={styles.cartao} aria-haspopup="dialog" onClick={() => escolherCartao(c.id)}
                draggable={gestor && !movendo} onDragStart={gestor ? e => iniciarArraste(e, c) : undefined} onDragEnd={gestor ? limparArraste : undefined}>
                <span className={styles.linhaCodigo}><span className={styles.codigo}>{codigo(c.id)}</span>{gestor && <i className={styles.alca} aria-hidden="true" />}</span>
                <span className={styles.anuncianteCartao}>{c.anunciante ?? "Cliente não informado"}</span>
                <strong>{c.titulo}</strong>
                <span className={styles.rodapeCartao}><span>{c.responsavel}</span>{c.prazo ? <time dateTime={c.prazo}>Prazo {dataCurta(c.prazo)}</time> : <span>Sem prazo</span>}</span>
              </button>
            </article>)}
            {!nestaEtapa.length && <p className={styles.vazio}>{alvo ? "Solte o cartão aqui" : "Nenhum cartão"}</p>}
          </div>
        </section>;
      })}
    </section>}

    {cartoes && <section className={styles.areaHistorico} aria-label="Histórico e conclusão">
      <details className={styles.historico} open={historicoAberto} onToggle={e => setHistoricoAberto(e.currentTarget.open)}>
        <summary>Histórico de concluídos <span aria-label={`${concluidos.length} cartões concluídos`}>{concluidos.length}</span></summary>
        {!concluidos.length ? <p className={styles.vazio}>Nenhum cartão concluído.</p> : <ul>
          {concluidos.map(c => <li key={c.id}><button type="button" className={styles.linhaHistorico} aria-haspopup="dialog" onClick={() => escolherCartao(c.id)}>
            <span><strong>{c.titulo}</strong><small>{[codigo(c.id), c.anunciante ?? "Cliente não informado", c.responsavel].join(" · ")}</small></span>
            {c.concluidoEm && <time dateTime={c.concluidoEm}>{dataConclusao.format(new Date(c.concluidoEm))}</time>}
          </button></li>)}
        </ul>}
      </details>
    </section>}

    {escolhido && <DetalhesCartao key={escolhido.id} cartao={escolhido} gestor={gestor} agir={agir} movendo={movendo}
      erro={erro} retorno={retorno} mover={destino => void mover(escolhido, destino)} fechar={() => selecionar(null)}
      limparRetorno={() => setRetorno("")} salvo={() => setRetorno("Atualização registrada no quadro local.")} />}
    {gestor && concluindo && <ConcluirCartao cartao={concluindo} agir={agir} cancelar={() => setConcluindo(null)} salvo={() => {
      setConcluindo(null); setHistoricoAberto(true); setRetorno("Cartão concluído e movido para o histórico.");
    }} />}
  </div>;
}

function DetalhesCartao({ cartao, gestor, agir, movendo, erro, retorno, mover, fechar, limparRetorno, salvo }: {
  cartao: CartaoManual; gestor: boolean; agir: Acao; movendo: boolean; erro: string; retorno: string;
  mover: (status: Status) => void; fechar: () => void; limparRetorno: () => void; salvo: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [editando, setEditando] = useState(false);
  useEffect(() => {
    const janela = dialogo.current;
    janela?.showModal();
    return () => janela?.close();
  }, []);

  function fecharDialogo() {
    dialogo.current?.close();
    fechar();
  }

  return <dialog ref={dialogo} className={styles.dialogoCartao} aria-labelledby="titulo-chamado-local"
    onCancel={e => { e.preventDefault(); fecharDialogo(); }}>
    <header className={styles.topoCartao}>
      <div>
        <p>{cartao.anunciante ?? "Cliente não informado"} <span>· {codigo(cartao.id)}</span></p>
        <h2 id="titulo-chamado-local">{cartao.titulo}</h2>
      </div>
      <button type="button" className={styles.fecharCartao} onClick={fecharDialogo} aria-label="Fechar cartão">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m5 5 10 10M15 5 5 15" /></svg>
      </button>
    </header>
    <div className={styles.corpoCartao}>
      <dl className={styles.metadados}>
        <div><dt>Status</dt><dd className={styles.statusCartao} data-cor={coresDasColunas[cartao.status]}>{cartao.status}</dd></div>
        <div><dt>Responsável</dt><dd>{cartao.responsavel}</dd></div>
        <div><dt>Prazo</dt><dd>{cartao.prazo ? dataCurta(cartao.prazo) : "Sem prazo"}</dd></div>
        {cartao.concluidoEm && <div><dt>Concluído em</dt><dd>{dataConclusao.format(new Date(cartao.concluidoEm))}</dd></div>}
      </dl>
      {gestor && editando ? <AtualizarCartao key={cartao.revisao} cartao={cartao} agir={agir} cancelar={() => setEditando(false)} salvo={() => {
        setEditando(false);
        salvo();
      }} /> : <>
        {cartao.atualizacao && <section className={styles.blocoDevolutiva}><h3>Devolutiva do gestor</h3><p>{cartao.atualizacao}</p></section>}
        <h3>Ação registrada</h3><p>{cartao.descricao}</p>
        {gestor && cartao.origem && <details className={styles.origem}><summary>Ver referência original</summary><p>{cartao.origem.trecho}</p></details>}
        {gestor && cartao.evidencia && <details className={styles.origem}><summary>Ver evidência</summary><p>{cartao.evidencia}</p></details>}
        {gestor && !!cartao.conclusoesAnteriores?.length && <details className={styles.origem}><summary>Conclusões anteriores</summary>
          <ul>{cartao.conclusoesAnteriores.map((c, i) => <li key={i}>
            <p>{c.quando ? dataConclusao.format(new Date(c.quando)) : "Data não registrada"}</p>
            {c.atualizacao && <p>{c.atualizacao}</p>}<p>{c.evidencia}</p>
          </li>)}</ul>
        </details>}
      </>}
    </div>
    {gestor && !editando && <footer className={styles.rodapeDetalhe}>
      {erro && <p className="form-error" role="alert">{erro}</p>}
      {retorno && <p className="form-notice" role="status">{retorno}</p>}
      <div className={styles.acoesFormulario}>
        <details className={styles.mover} key={cartao.revisao}>
          <summary className={styles.secundario}>Mover</summary>
          <ul>{statusEditaveis.filter(s => s !== cartao.status).map(s => <li key={s}><button type="button" disabled={movendo} onClick={e => {
            const menu = e.currentTarget.closest("details");
            if (menu) menu.open = false;
            mover(s);
          }}>{s}</button></li>)}</ul>
        </details>
        <button type="button" className={styles.primario} onClick={() => { limparRetorno(); setEditando(true); }}>Atualizar cartão</button>
      </div>
    </footer>}
  </dialog>;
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
      <label>Cliente final<input name="anunciante" maxLength={100} required /></label>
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
  const [desfecho, setDesfecho] = useState<Desfecho | null>(null);
  const [texto, setTexto] = useState("");
  const [origemTexto, setOrigemTexto] = useState<"local" | "ia" | "editado">("local");
  const geracao = useRef(0);
  useEffect(() => {
    const aberto = dialogo.current;
    aberto?.showModal();
    return () => { ++geracao.current; aberto?.close(); };
  }, []);

  async function sugerir(escolha: Desfecho) {
    const pedido = ++geracao.current;
    setDesfecho(escolha);
    setTexto(devolutivas[escolha][0]);
    setOrigemTexto("local");
    try {
      const { devolutiva } = await agir({ acao: "sugerir-devolutiva", id: cartao.id, revisao: cartao.revisao, desfecho: escolha });
      if (geracao.current === pedido && devolutiva?.geradoPorIa) {
        setTexto(devolutiva.texto);
        setOrigemTexto("ia");
      }
    } catch { /* O texto inicial permanece editável se a sugestão estiver indisponível. */ }
  }

  return <dialog ref={dialogo} className={styles.dialogoConclusao} aria-labelledby="titulo-conclusao" onCancel={e => {
    e.preventDefault();
    if (!pendente) cancelar();
  }}>
    <form className={`${styles.formMesa} ${styles.formConclusao}`} onSubmit={e => enviar(e, {
      acao: "atualizar", id: cartao.id, revisao: cartao.revisao, status: "Concluído", prazo: cartao.prazo ?? "",
    }, salvo)}>
      <h2 id="titulo-conclusao">Concluir cartão</h2>
      <p>{[cartao.anunciante, cartao.titulo].filter(Boolean).join(" · ")}</p>
      <fieldset className={styles.camposManuais} disabled={pendente}>
        <fieldset className={styles.opcoesDesfecho}>
          <legend>Resultado</legend>
          {(Object.keys(desfechos) as Desfecho[]).map(opcao => <label key={opcao}>
            <input type="radio" name="resultado" value={opcao} checked={desfecho === opcao} onChange={() => void sugerir(opcao)} required />
            {desfechos[opcao]}
          </label>)}
        </fieldset>
        <label>Devolutiva para a agência <small>{origemTexto === "ia" ? "Sugestão da IA local. Edite se precisar." : "A agência vê este texto."}</small>
          <textarea name="atualizacao" rows={2} maxLength={800} value={texto} placeholder="Escolha o resultado para preencher a devolutiva." onChange={e => {
            ++geracao.current;
            setTexto(e.target.value);
            setOrigemTexto("editado");
          }} required />
        </label>
        <label>Evidência interna <small>Só o gestor vê.</small><input name="evidencia" maxLength={400} required /></label>
      </fieldset>
      {erro && <p className="form-error" role="alert">{erro}</p>}
      <div className={styles.acoesFormulario}>
        <button type="submit" className={styles.primario} disabled={pendente || !desfecho}>{pendente ? "Concluindo…" : "Concluir e arquivar"}</button>
        <button type="button" className={styles.secundario} disabled={pendente} onClick={cancelar}>Cancelar</button>
      </div>
    </form>
  </dialog>;
}

function AtualizarCartao({ cartao, agir, cancelar, salvo }: { cartao: CartaoManual; agir: Acao; cancelar: () => void; salvo: () => void }) {
  const [status, setStatus] = useState<Status>(cartao.status);
  const { pendente, erro, enviar } = useEnvio(agir);
  const campoStatus = useRef<HTMLSelectElement>(null);
  useEffect(() => { campoStatus.current?.focus(); }, []);
  return <form className={styles.formMesa} onSubmit={e => enviar(e, { acao: "atualizar", id: cartao.id, revisao: cartao.revisao }, salvo)}>
    <h3>Atualizar cartão</h3>
    <fieldset className={styles.camposManuais} disabled={pendente}>
      <div className={styles.camposLadoALado}>
        <label>Novo status<select ref={campoStatus} name="status" value={status} onChange={e => setStatus(e.target.value as Status)}>{statusEditaveis.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Prazo<input type="date" name="prazo" defaultValue={cartao.prazo ?? ""} /></label>
      </div>
      {!cartao.anunciante && <label>Cliente final<input name="anunciante" maxLength={100} /></label>}
      <label>Atualização para a agência<textarea name="atualizacao" rows={2} maxLength={800} defaultValue={cartao.atualizacao ?? ""} required /></label>
      {status === "Concluído" && <label>Evidência interna<input name="evidencia" maxLength={400} defaultValue={cartao.evidencia ?? ""} required /></label>}
    </fieldset>
    <div className={styles.acoesFormulario}><button type="submit" className={styles.primario} disabled={pendente}>{pendente ? "Salvando…" : "Salvar atualização"}</button>
      <button type="button" className={styles.secundario} onClick={cancelar} disabled={pendente}>Cancelar</button></div>
    {erro && <p role="alert" className="form-error">{erro}</p>}
  </form>;
}
