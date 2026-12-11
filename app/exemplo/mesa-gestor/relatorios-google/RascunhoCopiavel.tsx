"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./relatorios.module.css";

export function RascunhoCopiavel({ titulo, periodo, texto }: { titulo: string; periodo: string; texto: string }) {
  const id = useId();
  const campoManual = useRef<HTMLTextAreaElement>(null);
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState<"livre" | "copiando" | "copiado" | "manual">("livre");

  useEffect(() => {
    if (estado === "manual" && aberto) {
      campoManual.current?.focus();
      campoManual.current?.select();
    }
    if (estado === "copiado") {
      const timer = window.setTimeout(() => setEstado("livre"), 2500);
      return () => window.clearTimeout(timer);
    }
  }, [estado, aberto]);

  async function copiar() {
    setEstado("copiando");
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiado");
    } catch {
      setAberto(true);
      setEstado("manual");
    }
  }

  return <>
    <div className={styles.linha}>
      <button type="button" className={styles.abrir} aria-expanded={aberto} aria-controls={id}
        onClick={() => setAberto(valor => !valor)}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="m5 8 5 5 5-5" />
        </svg>
        <span><strong>{titulo}</strong><small>{periodo}</small></span>
      </button>
      <button type="button" className={styles.copiar} onClick={copiar} disabled={estado === "copiando"}
        aria-label={`${estado === "copiado" ? "Copiado" : "Copiar"} · ${titulo}`}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="7" y="7" width="10" height="10" rx="1.8" />
          <path d="M13 7V4.8c0-1-.8-1.8-1.8-1.8H4.8c-1 0-1.8.8-1.8 1.8v6.4c0 1 .8 1.8 1.8 1.8H7" />
        </svg>
        {estado === "copiado" ? "Copiado" : "Copiar"}
      </button>
    </div>
    <span className={styles.leitor} role="status">{estado === "copiado" ? "Relatório copiado." : ""}</span>
    <div className={styles.texto} id={id} hidden={!aberto}>
      {estado === "manual" ? <>
        <p role="status">Copie o texto selecionado com o teclado ou pelo menu do aparelho.</p>
        <textarea aria-label={`Texto do relatório · ${titulo}`} ref={campoManual} readOnly rows={9} value={texto}
          onFocus={e => e.currentTarget.select()} />
      </> : <p>{texto}</p>}
    </div>
  </>;
}
