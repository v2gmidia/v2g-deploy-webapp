"use client";

import { useRef, useState, type FormEvent } from "react";
import { briefingTemMinimo, CAMPOS_DO_NEGOCIO, camposDeAcesso } from "@/lib/agencia/briefing-implantacao";
import type { FichaAnunciante } from "@/lib/agencia/ficha-anunciante";
import { NOME_PLATAFORMA, type BriefingDaImplantacao, type RegistroDaImplantacao } from "@/lib/agencia/implantacao";
import { CabecalhoAgencia } from "./Comuns";
import agencia from "./agencia.module.css";
import styles from "./entrada-em-lote.module.css";

export function OnboardingDaAgencia({ registro, ficha, gestor, salvar, agendar, voltar }: {
  registro: RegistroDaImplantacao;
  ficha: FichaAnunciante;
  gestor?: string;
  salvar: (briefing: BriefingDaImplantacao) => void;
  agendar: (momento: string) => string | null;
  voltar: () => void;
}) {
  const [etapa, setEtapa] = useState<"negocio" | "acessos">("negocio");
  const [erro, setErro] = useState("");
  const tituloEtapa = useRef<HTMLHeadingElement>(null);
  const { briefing } = registro;
  const acessos = camposDeAcesso(registro.plataformas);

  function editar(grupo: "negocio" | "acessos", id: string, resposta: string) {
    setErro("");
    salvar({ ...briefing, [grupo]: { ...briefing[grupo], [id]: resposta } });
  }

  function trocarEtapa(destino: "negocio" | "acessos") {
    setErro("");
    setEtapa(destino);
    requestAnimationFrame(() => tituloEtapa.current?.focus());
  }

  function avancar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!briefingTemMinimo(briefing.negocio)) {
      setErro("Informe a região atendida e descreva os principais produtos ou serviços do cliente.");
      return;
    }
    if (etapa === "negocio") trocarEtapa("acessos");
    else salvar({ ...briefing, concluido: true });
  }

  return <div className={agencia.raiz}>
    <button type="button" className={agencia.link} onClick={voltar}>Voltar à carteira</button>
    <CabecalhoAgencia titulo={briefing.concluido ? "Reunião de acessos" : "Onboarding do anunciante"}
      descricao={`${registro.anunciante} · ${registro.plataformas.map(p => NOME_PLATAFORMA[p]).join(" e ")}`} />
    <p className={`${agencia.estado} ${styles.resumoImplantacao}`}>
      {[ficha.atividadeOutra || ficha.atividade, `${ficha.cidade} / ${ficha.uf}`, ficha.site || ficha.instagram].filter(Boolean).join(" · ")}
    </p>
    {briefing.concluido ? <section className={styles.formImplantacao}>
      {registro.reuniao ? <>
        <h2>{registro.reuniaoConcluida ? "Reunião de acessos realizada" : "Reunião de acessos agendada na prévia"}</h2>
        <p>{registro.reuniao.replace("T", " às ")} · {gestor}</p>
      </> : <>
        <h2>Onboarding concluído</h2>
        <p>O briefing já está na Mesa. A reunião serve para o gestor conferir e obter os acessos com quem administra as contas.</p>
        {gestor ? <form onSubmit={evento => {
          evento.preventDefault();
          const momento = new FormData(evento.currentTarget).get("momento");
          setErro(agendar(typeof momento === "string" ? momento : "") ?? "");
        }}>
          <label>Horário de exemplo (Brasília)<input required type="datetime-local" name="momento" onChange={() => setErro("")} /></label>
          {erro && <p className="form-error" role="alert">{erro}</p>}
          <button className="cta" type="submit">Simular agendamento</button>
        </form> : <p className="form-warning">A reunião será liberada quando a V2G definir um gestor para a agência.</p>}
      </>}
    </section> : <form className={styles.formImplantacao} onSubmit={avancar}>
      <h2 tabIndex={-1} ref={tituloEtapa}>{etapa === "negocio" ? "1 de 2 · Sobre o negócio" : "2 de 2 · Preparar acessos"}</h2>
      <p>{etapa === "negocio" ? "Responda sobre o cliente da sua agência. A ficha já trouxe a identificação e os links." : "Preencha o que a agência já souber. IDs, titularidade e contatos ajudam o gestor a saber quem deve estar na reunião."}</p>
      {etapa === "acessos" && <p className={styles.detalhes}>Use somente nomes, contatos profissionais e identificadores de contas. Guarde senhas, tokens e códigos de verificação com os titulares.</p>}
      <div className={styles.camposImplantacao}>
        {etapa === "negocio" ? CAMPOS_DO_NEGOCIO.map(campo => <label key={campo.id}>
          {campo.rotulo}{!campo.obrigatorio && <small>Se souber</small>}
          <textarea rows={2} maxLength={1000} required={campo.obrigatorio} value={briefing.negocio[campo.id] ?? ""}
            placeholder={campo.exemplo} onChange={evento => editar("negocio", campo.id, evento.target.value)} />
        </label>) : acessos.map(campo => <label key={campo.id}>
          {campo.rotulo}
          <input type={campo.tipo ?? "text"} autoComplete={campo.autocomplete}
            value={briefing.acessos[campo.id] ?? ""} maxLength={240} placeholder={campo.exemplo}
            onChange={evento => editar("acessos", campo.id, evento.target.value)} />
        </label>)}
      </div>
      {erro && <p className="form-error" role="alert">{erro}</p>}
      <div className={styles.acoesEdicao}>
        <button type="submit" className="cta">{etapa === "negocio" ? "Continuar para acessos" : "Concluir onboarding"}</button>
        {etapa === "acessos" && <button type="button" className={agencia.link} onClick={() => trocarEtapa("negocio")}>Rever negócio</button>}
      </div>
    </form>}
  </div>;
}
