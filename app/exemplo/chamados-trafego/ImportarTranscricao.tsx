"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { type CartaoSugerido, type LoteDeCartoes } from "./contrato-local";
import { lerArquivoDeChamados } from "./ler-arquivo";
import styles from "./quadro.module.css";

function agrupar(sugestoes: CartaoSugerido[]) {
  const grupos = new Map<string, CartaoSugerido[]>();
  for (const cartao of sugestoes) {
    const doAnunciante = grupos.get(cartao.anunciante) ?? [];
    if (!grupos.has(cartao.anunciante)) grupos.set(cartao.anunciante, doAnunciante);
    doAnunciante.push(cartao);
  }
  return [...grupos];
}

type RespostaMeet = { lote?: LoteDeCartoes; adicionados?: number; repetidos?: number };

export function ImportarTranscricao({ agir, fechar, concluido }: {
  agir: (corpo: Record<string, unknown>) => Promise<RespostaMeet>;
  fechar: () => void;
  concluido: (adicionados: number, repetidos: number) => void;
}) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [anunciantes, setAnunciantes] = useState("");
  const [lote, setLote] = useState<LoteDeCartoes | null>(null);
  const [ids, selecionar] = useState<Set<string>>(new Set());
  const [pendente, setPendente] = useState<"analisar" | "adicionar" | null>(null);
  const [erro, setErro] = useState("");
  const emCurso = useRef(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const listas = agrupar(lote?.sugestoes ?? []);

  useEffect(() => { titulo.current?.focus(); }, [lote]);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (emCurso.current) return;
    emCurso.current = true;
    setPendente(lote ? "adicionar" : "analisar");
    setErro("");
    try {
      if (lote) {
        const resposta = await agir({ acao: "adicionar-lote-meet", loteId: lote.id, ids: [...ids] });
        concluido(resposta.adicionados ?? 0, resposta.repetidos ?? 0);
      } else if (arquivo) {
        const texto = await lerArquivoDeChamados(arquivo);
        const { lote: analisado } = await agir({ acao: "analisar-meet", texto, anunciantes });
        if (!analisado) throw new Error("O gerador local não retornou as sugestões.");
        selecionar(new Set(analisado.sugestoes.filter(c => !c.confirmarConta && !c.possivelDuplicidade).map(c => c.id)));
        setLote(analisado);
      }
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível completar a ação local.");
    } finally {
      emCurso.current = false;
      setPendente(null);
    }
  }

  return <form className={`${styles.detalhe} ${styles.formAgencia} ${styles.importacao}`} onSubmit={enviar} aria-busy={!!pendente}>
    <div className={styles.cabecalhoFormulario}>
      <h2 ref={titulo} tabIndex={-1}>{lote ? "Revisar cartões gerados" : "Importar arquivo"}</h2>
      <button type="button" className={styles.secundario} disabled={!!pendente} onClick={fechar}>Fechar</button>
    </div>
    {erro && <p className="form-error" role="alert">{erro}</p>}
    {lote ? <>
      <div className={styles.controlesLote}>
        <p role="status">{lote.sugestoes.length} {lote.sugestoes.length === 1 ? "sugestão" : "sugestões"} · {ids.size} {ids.size === 1 ? "selecionada" : "selecionadas"}</p>
        {!!lote.sugestoes.length && <button type="button" className={styles.secundario} disabled={!!pendente} onClick={() =>
          selecionar(ids.size === lote.sugestoes.length ? new Set() : new Set(lote.sugestoes.map(c => c.id)))}>
          {ids.size === lote.sugestoes.length ? "Desmarcar todas" : "Selecionar todas"}
        </button>}
      </div>
      {!lote.sugestoes.length && <p className={styles.vazio}>Não encontramos uma ação clara de tráfego pago. Se o arquivo não identifica o cliente final, volte e informe o nome.</p>}
      {!!lote.trechosAmbiguos && <p className="form-warning">{lote.trechosAmbiguos} {lote.trechosAmbiguos === 1 ? "trecho ficou" : "trechos ficaram"} sem anunciante definido.</p>}
      {!!listas.length && <fieldset className={styles.revisaoLote} disabled={!!pendente} aria-label="Cartões sugeridos">
        {listas.map(([nome, cartoes]) => <section key={nome} aria-label={nome}>
          <h3>{nome}</h3>
          <ul>{cartoes.map(c => <li key={c.id}>
            <label><input type="checkbox" checked={ids.has(c.id)} onChange={e => {
              const marcado = e.target.checked;
              selecionar(atual => {
                const proximos = new Set(atual);
                if (marcado) proximos.add(c.id);
                else proximos.delete(c.id);
                return proximos;
              });
            }} /><span><strong>{c.titulo}</strong><small>{c.acao}</small></span></label>
            <div className={styles.metaSugestao}>
              {!!c.detalhes.length && <p>{c.detalhes.join(" ")}</p>}
              <p>{[c.status, c.responsavel, ...(c.horarios.length ? [c.horarios.join(", ")] : [])].join(" · ")}</p>
              {c.prazo && <p>Prazo citado na call <time dateTime={c.prazo}>{c.prazo.split("-").reverse().join("/")}</time></p>}
              {c.confirmarConta && <p className={styles.atencaoLote}>Confirme o anunciante mencionado.</p>}
              {c.possivelDuplicidade && <p className={styles.atencaoLote}>Confira se já está coberto pelo cartão de retomada.</p>}
            </div>
          </li>)}</ul>
        </section>)}
      </fieldset>}
      <div className={styles.acoesFormulario}>
        <button type="submit" className={styles.primario} disabled={!!pendente || !ids.size}>
          {pendente === "adicionar" ? "Adicionando…" : ids.size === 1 ? "Adicionar 1 cartão ao quadro" : ids.size ? `Adicionar ${ids.size} cartões ao quadro` : "Adicionar ao quadro"}
        </button>
        <button type="button" className={styles.secundario} disabled={!!pendente} onClick={() => { setLote(null); setArquivo(null); setErro(""); }}>Voltar ao arquivo</button>
      </div>
    </> : <>
      <fieldset className={styles.camposManuais} disabled={!!pendente}>
        <label className={styles.seletorArquivo}>Arquivo da reunião
          <input type="file" accept=".txt,.pdf,text/plain,application/pdf" onChange={e => {
            setArquivo(e.target.files?.[0] ?? null); setErro("");
          }} />
          <small>TXT ou PDF com texto, até 10 MB.</small>
        </label>
        <details className={styles.origem}>
          <summary>Informar cliente final</summary>
          <label>Cliente final <small>Preencha se o nome não aparecer no arquivo. Para vários clientes, separe os nomes por vírgula.</small>
            <input value={anunciantes} onChange={e => setAnunciantes(e.target.value)} maxLength={2_200} placeholder="Ex.: Fleetlink, Sfinge" />
          </label>
        </details>
      </fieldset>
      <div className={styles.acoesFormulario}>
        <button type="submit" className={styles.primario} disabled={!!pendente || !arquivo}>{pendente === "analisar" ? "Analisando arquivo…" : "Gerar cartões"}</button>
      </div>
    </>}
  </form>;
}
