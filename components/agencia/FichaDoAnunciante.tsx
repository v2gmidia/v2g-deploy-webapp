"use client";

import { useId, useState, type FormEvent } from "react";
import { buscarAtividades, normalizarAtividade } from "@/lib/onboarding/atividades";
import {
  ATIVIDADE_OUTROS, atividadeEhOutros, municipiosDaUf, UFS_DA_FICHA, validarFichaAnunciante, type ErrosDaFicha,
  type FichaAnunciante, type RascunhoDaFicha,
} from "@/lib/agencia/ficha-anunciante";
import { BuscaDoCatalogo } from "./BuscaDoCatalogo";
import agencia from "./agencia.module.css";
import styles from "./entrada-em-lote.module.css";

const fichaVazia: RascunhoDaFicha = {
  nomeLegal: "", tipoDocumento: "cnpj", documento: "", cidade: "", uf: "", atividade: "", atividadeOutra: "", site: "", instagram: "",
};

export function FichaDoAnunciante({ nome, inicial, salvar, fechar }: {
  nome: string;
  inicial?: Partial<RascunhoDaFicha>;
  salvar: (ficha: FichaAnunciante) => void;
  fechar: () => void;
}) {
  const [ficha, setFicha] = useState<RascunhoDaFicha>(() => ({
    ...fichaVazia, ...inicial, site: inicial?.site?.replace(/^https?:\/\//i, "") ?? "",
  }));
  const [erros, setErros] = useState<ErrosDaFicha>({});
  const id = useId();
  const rotuloDocumento = ficha.tipoDocumento === "cnpj" ? "CNPJ" : "CPF";
  const maxDocumento = ficha.tipoDocumento === "cnpj" ? 14 : 11;
  const outros = atividadeEhOutros(ficha.atividade);
  const buscaCidade = normalizarAtividade(ficha.cidade);
  const cidades = municipiosDaUf(ficha.uf).filter(([, cidade]) => normalizarAtividade(cidade).includes(buscaCidade))
    .slice(0, 8).map(([, cidade]) => cidade);

  function editar(campo: Exclude<keyof RascunhoDaFicha, "tipoDocumento">, valor: string) {
    setFicha(atual => ({ ...atual, [campo]: valor, ...(campo === "uf" ? { cidade: "" } : {}) }));
    setErros(atuais => ({ ...atuais, [campo]: undefined,
      ...(campo === "uf" ? { cidade: undefined } : {}),
      ...(campo === "atividade" ? { atividadeOutra: undefined } : {}),
      ...(campo === "instagram" && atuais.site === "Preencha o site ou o Instagram do anunciante." ? { site: undefined } : {}),
    }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = validarFichaAnunciante(ficha);
    if ("erros" in resultado) {
      setErros(resultado.erros);
      const primeiro = Object.keys(resultado.erros)[0];
      const controle = primeiro && evento.currentTarget.elements.namedItem(primeiro);
      if (controle instanceof HTMLElement) controle.focus();
      return;
    }
    salvar(resultado.ficha);
  }

  const erroDoCampo = (campo: keyof RascunhoDaFicha) => erros[campo] &&
    <span id={id + "-" + campo + "-erro"} className={styles.erro} role="alert">{erros[campo]}</span>;
  const atributos = (campo: keyof RascunhoDaFicha) => ({
    name: campo, id: id + "-" + campo, "aria-invalid": Boolean(erros[campo]),
    "aria-describedby": erros[campo] ? id + "-" + campo + "-erro" : undefined,
  });

  return <form className={styles.configurar} onSubmit={enviar} noValidate>
    <fieldset className={styles.ficha}>
      <legend>Ficha de {nome}</legend>
      <p className={styles.fichaLargura}>Use dados fictícios. Preencha a identificação, o ramo e pelo menos um endereço online.</p>
      <div className={styles.fichaLargura}>
        <label htmlFor={id + "-nomeLegal"}>{ficha.tipoDocumento === "cnpj" ? "Razão social" : "Nome completo"}</label>
        <input {...atributos("nomeLegal")} required autoFocus value={ficha.nomeLegal} autoComplete="off" maxLength={200}
          onChange={evento => editar("nomeLegal", evento.target.value)} />
        {erroDoCampo("nomeLegal")}
      </div>
      <div>
        <label htmlFor={id + "-tipoDocumento"}>Tipo de documento</label>
        <select id={id + "-tipoDocumento"} value={ficha.tipoDocumento} onChange={evento => {
          const tipoDocumento = evento.target.value === "cpf" ? "cpf" : "cnpj";
          setFicha(atual => ({ ...atual, tipoDocumento, documento: "" }));
          setErros(atuais => ({ ...atuais, documento: undefined }));
        }}>
          <option value="cnpj">CNPJ</option>
          <option value="cpf">CPF</option>
        </select>
      </div>
      <div>
        <label htmlFor={id + "-documento"}>{rotuloDocumento} do anunciante</label>
        <input {...atributos("documento")} required value={ficha.documento} autoComplete="off" spellCheck={false}
          inputMode={ficha.tipoDocumento === "cpf" ? "numeric" : "text"} autoCapitalize="characters"
          placeholder={ficha.tipoDocumento === "cpf" ? "11 dígitos" : "14 caracteres"} onChange={evento => {
            const valor = evento.target.value.replace(/[./\-\s]/g, "");
            const formato = ficha.tipoDocumento === "cpf" ? /^\d{0,11}$/ : /^[0-9A-Za-z]{0,12}[0-9]{0,2}$/;
            if (valor.length > maxDocumento || !formato.test(valor)) {
              setErros(atuais => ({ ...atuais, documento: ficha.tipoDocumento === "cpf" ? "Use até 11 números."
                : "Use até 14 letras e números. Os dois últimos caracteres devem ser números." }));
              return;
            }
            editar("documento", valor.toUpperCase());
          }} />
        {erroDoCampo("documento")}
      </div>
      <div>
        <label htmlFor={id + "-uf"}>UF</label>
        <select {...atributos("uf")} required value={ficha.uf} onChange={evento => editar("uf", evento.target.value)}>
          <option value="">Selecione</option>
          {UFS_DA_FICHA.map(uf => <option key={uf}>{uf}</option>)}
        </select>
        {erroDoCampo("uf")}
      </div>
      <BuscaDoCatalogo id={id + "-cidade"} campo="cidade" rotulo="Cidade" valor={ficha.cidade} opcoes={cidades}
        alterar={valor => editar("cidade", valor)} erro={erros.cidade} desabilitado={!ficha.uf}
        placeholder={ficha.uf ? "Digite para buscar a cidade" : "Selecione a UF primeiro"} />
      <div className={styles.fichaLargura}>
        <BuscaDoCatalogo id={id + "-atividade"} campo="atividade" rotulo="Ramo de atividade" valor={ficha.atividade}
          opcoes={[...buscarAtividades(ficha.atividade), ATIVIDADE_OUTROS]} alterar={valor => editar("atividade", valor)} erro={erros.atividade}
          placeholder="Ex.: Cafeteria, Arquitetura, Design de interiores" />
        {outros && <div className={styles.outroRamo}>
          <label htmlFor={id + "-atividadeOutra"}>Qual é o ramo de atividade?</label>
          <input {...atributos("atividadeOutra")} required autoFocus value={ficha.atividadeOutra} maxLength={160}
            placeholder="Ex.: Manutenção de drones agrícolas" onChange={evento => editar("atividadeOutra", evento.target.value)} />
          {erroDoCampo("atividadeOutra")}
        </div>}
      </div>
      <fieldset className={styles.presenca}>
        <legend>Presença online</legend>
        <p>Preencha pelo menos um dos dois campos.</p>
        <div className={styles.camposPresenca}>
          <div>
            <label htmlFor={id + "-site"}>Site</label>
            <div className={styles.prefixoSite}>
              <span aria-hidden="true">https://</span>
              <input {...atributos("site")} type="text" inputMode="url" value={ficha.site} maxLength={240}
                placeholder="exemplo.com.br" onChange={evento => editar("site", evento.target.value.replace(/^https?:\/\//i, ""))} />
            </div>
            {erroDoCampo("site")}
          </div>
          <div>
            <label htmlFor={id + "-instagram"}>Instagram</label>
            <input {...atributos("instagram")} value={ficha.instagram} maxLength={240} autoComplete="off" spellCheck={false}
              placeholder="instagram.com/perfil ou @perfil" onChange={evento => editar("instagram", evento.target.value)} />
            {erroDoCampo("instagram")}
          </div>
        </div>
      </fieldset>
    </fieldset>
    <div className={styles.acoesEdicao}>
      <button type="submit" className="cta">Salvar ficha</button>
      <button type="button" className={agencia.link} onClick={fechar}>Cancelar</button>
    </div>
  </form>;
}
