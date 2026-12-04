"use client";

import { useState } from "react";
import styles from "./entrada-em-lote.module.css";

export function BuscaDoCatalogo({ id, campo, rotulo, valor, opcoes, alterar, erro, placeholder, desabilitado }: {
  id: string;
  campo: string;
  rotulo: string;
  valor: string;
  opcoes: readonly string[];
  alterar: (valor: string) => void;
  erro?: string;
  placeholder: string;
  desabilitado?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const visivel = aberto && !desabilitado;
  const lista = `${id}-opcoes`;

  function escolher(opcao: string) {
    alterar(opcao);
    setAtivo(-1);
    setAberto(false);
  }

  return <div className={styles.buscaCatalogo}>
    <label htmlFor={id}>{rotulo}</label>
    <input id={id} name={campo} type="search" role="combobox" autoComplete="off" aria-required="true"
      aria-autocomplete="list" aria-expanded={visivel} aria-controls={visivel ? lista : undefined}
      aria-activedescendant={visivel && opcoes[ativo] ? `${lista}-${ativo}` : undefined}
      aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : undefined}
      disabled={desabilitado} maxLength={160} value={valor} placeholder={placeholder}
      onFocus={() => { setAberto(true); setAtivo(-1); }} onBlur={() => setAberto(false)}
      onChange={evento => { alterar(evento.target.value); setAberto(true); setAtivo(-1); }}
      onKeyDown={evento => {
        if (evento.key === "Escape" && visivel) { evento.preventDefault(); setAberto(false); return; }
        if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
          evento.preventDefault();
          setAberto(true);
          setAtivo(indice => evento.key === "ArrowDown" ? Math.min(indice + 1, opcoes.length - 1) : Math.max(0, indice - 1));
        } else if (evento.key === "Enter" && visivel && opcoes[ativo]) {
          evento.preventDefault();
          escolher(opcoes[ativo]);
        }
      }} />
    {visivel && <div className={styles.sugestoesCatalogo}>
      <ul id={lista} role="listbox" aria-label={`Sugestões de ${rotulo.toLowerCase()}`}>
        {opcoes.map((opcao, indice) => <li key={opcao} role="presentation">
          <button type="button" id={`${lista}-${indice}`} role="option" tabIndex={-1} aria-selected={indice === ativo}
            onMouseDown={evento => evento.preventDefault()} onClick={() => escolher(opcao)}>{opcao}</button>
        </li>)}
      </ul>
      {opcoes.length === 0 && <span role="status">Nenhuma opção encontrada.</span>}
    </div>}
    {erro && <span className={styles.erro} role="alert" id={`${id}-erro`}>{erro}</span>}
  </div>;
}
