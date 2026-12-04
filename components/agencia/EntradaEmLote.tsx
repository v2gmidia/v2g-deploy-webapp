"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  documentoDaEntradaInvalido, interpretarClientesColados, LIMITE_DE_CLIENTES, nomeComparavel,
  type CanalDeAnuncio, type ClienteParaEntrada,
} from "@/lib/agencia/entrada-em-lote";
import { Marca } from "@/components/ui/Marca";
import { CabecalhoAgencia } from "./Comuns";
import type { FichaAnunciante } from "@/lib/agencia/ficha-anunciante";
import { lerDocumentoContratante } from "@/lib/contratacao/documento-contratante";
import { acessosInformadosNaEntrada, briefingTemMinimo } from "@/lib/agencia/briefing-implantacao";
import {
  estadoDaImplantacao, prepararEmailDeImplantacao, selecionarGestorDaAgencia, vagasReservadas,
  type BriefingDaImplantacao, type EmailDeImplantacao, type GestorDaImplantacao, type RegistroDaImplantacao,
} from "@/lib/agencia/implantacao";
import { FichaDoAnunciante } from "./FichaDoAnunciante";
import { OnboardingDaAgencia } from "./OnboardingDaAgencia";
import { ImplantacoesDaMesa } from "./ImplantacoesDaMesa";
import { registrarConclusaoDaReuniao } from "@/lib/agencia/agenda-da-mesa";
import onboarding from "@/app/(fluxo)/onboarding/OnboardingNovo.module.css";
import agencia from "./agencia.module.css";
import styles from "./entrada-em-lote.module.css";

type Linha = ClienteParaEntrada & { id: number };
type Etapa = "entrada" | "revisao" | "carteira" | "mesa";
type Plataforma = Exclude<CanalDeAnuncio, "a_confirmar">;
type ContasDaPrevia = Partial<Record<number, Plataforma[]>>;

type ImplantacaoLocal = { registros: RegistroDaImplantacao[]; emails: EmailDeImplantacao[] };
const GESTOR_DA_PREVIA: GestorDaImplantacao = { id: "gestor-demo", nome: "Cauã", email: "caua@example.invalid", ativo: true };
const AGENCIA_DA_PREVIA = { id: "agencia-demo", nome: "Agência de exemplo" };

const CarteiraLocal = createContext<{
  clientes: Linha[];
  vagasContratadas: number;
  vagasDisponiveis: number;
  contas: ContasDaPrevia;
  fichas: Partial<Record<number, FichaAnunciante>>;
  implantacao: ImplantacaoLocal;
  salvarFicha: (id: number, ficha: FichaAnunciante) => void;
  configurar: (id: number, plataformas: Plataforma[]) => void;
  registrar: (cliente: Linha) => void;
  salvarBriefing: (id: number, briefing: BriefingDaImplantacao) => void;
  agendar: (id: number, momento: string) => string | null;
  concluirReuniao: (id: number, concluida: boolean) => void;
  adicionar: () => void;
  abrirMesa: () => void;
  abrirCarteira: () => void;
} | null>(null);

const EXEMPLO = [
  "Café da Praça", "Clínica Horizonte", "Barbearia Central", "Casa Botânica",
  "Escola Raiz", "Studio Norte", "Oficina do Bairro", "Padaria Aurora",
  "Ótica Avenida", "Flor de Sal", "Academia Movimento", "Pet do Parque",
  "Bistrô Manjericão", "Ateliê Estação", "Mercado da Vila", "Fisio Centro",
  "Papelaria Ponto", "Escola Ipê", "Loja Terracota", "Restaurante Varanda",
].join("\n");

const MAX_LINHAS_RESUMO = 5;
const CANAIS = { meta: "Meta", google: "Google Ads", a_confirmar: "" };

function descreverClientes(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? "cliente" : "clientes"}`;
}

function linhaVazia(id: number): Linha {
  return { id, nome: "", canal: "a_confirmar", contaId: "" };
}

function fichaDaColagem(valor?: string) {
  const documento = lerDocumentoContratante(valor);
  return documento ? { tipoDocumento: documento.tipo, documento: documento.numero } : undefined;
}

export function EntradaEmLote({ vagasContratadas, carteira, mesa }: { vagasContratadas: number; carteira: ReactNode; mesa: ReactNode }) {
  const [etapa, setEtapa] = useState<Etapa>("entrada");
  const [linhas, setLinhas] = useState<Linha[]>([linhaVazia(1)]);
  const [clientes, setClientes] = useState<Linha[]>([]);
  const [contas, setContas] = useState<ContasDaPrevia>({});
  const [fichas, setFichas] = useState<Partial<Record<number, FichaAnunciante>>>({});
  const [implantacao, setImplantacao] = useState<ImplantacaoLocal>({ registros: [], emails: [] });
  const [colagemAberta, setColagemAberta] = useState(false);
  const [textoColado, setTextoColado] = useState("");
  const [erroColagem, setErroColagem] = useState("");
  const [linhaInvalida, setLinhaInvalida] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [edicao, setEdicao] = useState<Linha | null>(null);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const proximoId = useRef(2);
  const titulo = useRef<HTMLHeadingElement>(null);
  const campoEmLote = useRef<HTMLTextAreaElement>(null);
  const iniciou = useRef(false);
  const idDaTela = useId();
  const ids = clientes.map(cliente => cliente.id);
  const vagasDisponiveis = vagasContratadas - vagasReservadas(ids, contas);

  useEffect(() => {
    if (iniciou.current && etapa !== "carteira") titulo.current?.focus();
  }, [etapa]);

  const irPara = (destino: Etapa) => {
    iniciou.current = true;
    setErro("");
    setEtapa(destino);
  };

  const idDoCampo = (id: number) => `${idDaTela}-nome-${id}`;

  function focarNome(id: number) {
    requestAnimationFrame(() => document.getElementById(idDoCampo(id))?.focus());
  }

  function adicionarCampo() {
    if (linhas.length >= LIMITE_DE_CLIENTES) return;
    const nova = linhaVazia(proximoId.current++);
    setLinhas(atuais => [...atuais, nova]);
    focarNome(nova.id);
  }

  function removerCampo(id: number) {
    const indice = linhas.findIndex(linha => linha.id === id);
    const vizinha = linhas[indice + 1] ?? linhas[indice - 1];
    if (!vizinha) return;
    setLinhas(atuais => atuais.filter(linha => linha.id !== id));
    if (linhaInvalida === id) setLinhaInvalida(null);
    focarNome(vizinha.id);
  }

  function revisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (colagemAberta && textoColado.trim()) {
      setErroColagem("Clique em Adicionar nomes da lista para incluir esse texto na revisão.");
      campoEmLote.current?.focus();
      return;
    }
    const vazia = linhas.find(linha => !linha.nome.trim());
    if (vazia) {
      setLinhaInvalida(vazia.id);
      focarNome(vazia.id);
      return;
    }
    setLinhas(atuais => atuais.map(linha => ({ ...linha, nome: linha.nome.trim() })));
    setColagemAberta(false);
    setErroColagem("");
    setMostrarTodos(linhas.some(documentoDaEntradaInvalido));
    irPara("revisao");
  }

  function adicionarColagem() {
    const resultado = interpretarClientesColados(textoColado);
    if (resultado.linhasComErro?.length) {
      setErroColagem(`Confira as aspas. Registro com erro: ${resultado.linhasComErro.join(", ")}.`);
      campoEmLote.current?.focus();
      return;
    }
    const preenchidos = linhas.filter(linha => linha.nome.trim() || linha.canal !== "a_confirmar" || linha.contaId || linha.documento);
    const faltam = LIMITE_DE_CLIENTES - preenchidos.length;
    if (!resultado.clientes.length) {
      setErroColagem("Cole pelo menos um nome para adicionar à lista.");
      campoEmLote.current?.focus();
      return;
    }
    if (resultado.excedentes || resultado.clientes.length > faltam) {
      setErroColagem(faltam > 0 ? `Ainda cabem ${descreverClientes(faltam)} nesta lista.` : "A lista já tem 100 clientes.");
      campoEmLote.current?.focus();
      return;
    }
    const novos = resultado.clientes.map(cliente => ({ ...cliente, id: proximoId.current++ }));
    setLinhas([...preenchidos, ...novos]);
    setLinhaInvalida(null);
    setTextoColado("");
    setErroColagem("");
    setColagemAberta(false);
    focarNome((novos.find(cliente => !cliente.nome) ?? novos[0]!).id);
  }

  function abrirColagem() {
    setColagemAberta(true);
    setErroColagem("");
    requestAnimationFrame(() => campoEmLote.current?.focus());
  }

  function fecharEdicao(id: number) {
    setEdicao(null);
    setErro("");
    requestAnimationFrame(() => (document.getElementById(`${idDaTela}-editar-${id}`) ?? titulo.current)?.focus());
  }

  function salvarEdicao(evento: FormEvent<HTMLFormElement>, cliente: Linha) {
    evento.preventDefault();
    const nome = cliente.nome.trim();
    if (!nome) {
      setErro("Informe o nome do cliente.");
      return;
    }
    if (documentoDaEntradaInvalido(cliente)) {
      setErro("Confira o CPF ou CNPJ informado.");
      evento.currentTarget.querySelector<HTMLInputElement>('[name="documento"]')?.focus();
      return;
    }
    setLinhas(atuais => atuais.map(linha => linha.id === cliente.id
      ? { ...cliente, nome, contaId: cliente.contaId.trim() }
      : linha));
    fecharEdicao(cliente.id);
  }

  function retirarDaLista(id: number) {
    const indice = linhas.findIndex(linha => linha.id === id);
    const restantes = linhas.filter(linha => linha.id !== id);
    const vizinho = restantes[indice] ?? restantes[indice - 1];
    setLinhas(vizinho ? restantes : [linhaVazia(proximoId.current++)]);
    if (vizinho) {
      fecharEdicao(vizinho.id);
    } else {
      setEdicao(null);
      irPara("entrada");
    }
  }

  function registrar(cliente: Linha) {
    const plataformas = contas[cliente.id];
    const ficha = fichas[cliente.id];
    if (!ids.includes(cliente.id) || !ficha?.municipioId || !(ficha.site || ficha.instagram) || !plataformas?.length) return;
    setImplantacao(atual => {
      if (atual.registros.some(item => item.clienteId === cliente.id)) return atual;
      const atribuido = atual.registros.find(item => item.gestorId);
      const gestor = selecionarGestorDaAgencia({ agenciaId: AGENCIA_DA_PREVIA.id, clientesDaAgencia: clientes.length,
        gestores: [GESTOR_DA_PREVIA], atribuicoes: atribuido?.gestorId ? [{ agenciaId: AGENCIA_DA_PREVIA.id,
          gestorId: atribuido.gestorId, clientes: atual.registros.length }] : [] });
      const registro: RegistroDaImplantacao = { clienteId: cliente.id, anunciante: cliente.nome,
        agenciaId: AGENCIA_DA_PREVIA.id, agencia: AGENCIA_DA_PREVIA.nome, plataformas,
        gestorId: gestor?.id ?? null, briefing: { negocio: {}, acessos: acessosInformadosNaEntrada(cliente, plataformas), concluido: false }, reuniao: null };
      const email = gestor ? prepararEmailDeImplantacao(registro, gestor) : null;
      return { registros: [...atual.registros, registro], emails: email ? [...atual.emails, email] : atual.emails };
    });
  }

  function salvarBriefing(id: number, briefing: BriefingDaImplantacao) {
    if (briefing.concluido && !briefingTemMinimo(briefing.negocio)) return;
    setImplantacao(atual => ({ ...atual, registros: atual.registros.map(item => item.clienteId === id && !item.briefing.concluido
      ? { ...item, briefing } : item) }));
  }

  function agendar(id: number, momento: string) {
    const horario = Date.parse(`${momento}:00-03:00`);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(momento) || !(horario > Date.now())) return "Escolha uma data e um horário futuros.";
    const registro = implantacao.registros.find(item => item.clienteId === id);
    if (!registro?.gestorId || !registro.briefing.concluido || registro.reuniao) return "Confira o responsável e a conclusão do onboarding antes de agendar.";
    const conflito = implantacao.registros.some(item => item.gestorId === registro.gestorId && item.reuniao
      && Math.abs(Date.parse(`${item.reuniao}:00-03:00`) - horario) < 25 * 60 * 1000);
    if (conflito) return "O gestor já tem uma reunião nesse horário de exemplo. Escolha outro horário.";
    setImplantacao(atual => ({ ...atual, registros: atual.registros.map(item => item.clienteId === id && item.gestorId && item.briefing.concluido && !item.reuniao
      ? { ...item, reuniao: momento } : item) }));
    return null;
  }

  if (etapa === "carteira" || etapa === "mesa") {
    return <CarteiraLocal.Provider value={{ clientes, contas, fichas, vagasContratadas, vagasDisponiveis,
      implantacao, registrar, salvarBriefing, agendar,
      concluirReuniao: (id, concluida) => setImplantacao(atual => ({ ...atual,
        registros: registrarConclusaoDaReuniao(atual.registros, GESTOR_DA_PREVIA.id, id, concluida),
      })),
      adicionar: () => irPara("entrada"), abrirMesa: () => irPara("mesa"), abrirCarteira: () => irPara("carteira"),
      salvarFicha: (id, ficha) => setFichas(atuais => ({ ...atuais, [id]: ficha })),
      configurar: (id, plataformas) => setContas(atuais => {
        const existentes = atuais[id] ?? [];
        const combinadas = [...new Set([...existentes, ...plataformas])];
        const proximo = { ...atuais, [id]: combinadas };
        if (combinadas.length === existentes.length || vagasReservadas(ids, proximo) > vagasContratadas || !ids.includes(id)) return atuais;
        return proximo;
      }) }}>{etapa === "carteira" ? carteira : mesa}</CarteiraLocal.Provider>;
  }

  const nomes = linhas.map(cliente => nomeComparavel(cliente.nome));
  const repetidos = new Set(nomes.filter((nome, indice) => nome && nomes.indexOf(nome) !== indice));
  const faltaNome = linhas.some(cliente => !cliente.nome.trim());
  const temDocumentoInvalido = linhas.some(documentoDaEntradaInvalido);
  const temMais = linhas.length > MAX_LINHAS_RESUMO;
  const visiveis = mostrarTodos ? linhas : linhas.slice(0, MAX_LINHAS_RESUMO);

  return <div className="auth-shell"><main className="auth-wrap">
    <div className="onb-v2 onb-v2-etapa">
      <header className="onb-v2-topo"><Marca editorial /><span className={styles.previa}>Prévia · compra simulada</span></header>
      <div className={onboarding.jornada}>
        <div className={onboarding.progresso} aria-hidden="true"><span style={{ width: etapa === "entrada" ? "50%" : "100%" }} /></div>
        <div className={onboarding.topo}><span>Configuração da agência</span><span>Etapa {etapa === "entrada" ? "1" : "2"} de 2</span></div>
        <section className={`${onboarding.pergunta} ${styles.superficie}`}>
          {etapa === "entrada" ? <>
            <h1 ref={titulo} tabIndex={-1}>Adicione os clientes da sua agência</h1>
            <p className={onboarding.ajuda}>{clientes.length === 0 && <><strong>{vagasContratadas} vagas contratadas.</strong> Cada vaga atende uma conta de anúncios. </>}
              Comece por quem você quer atender agora.</p>
            <form className={styles.compositor} onSubmit={revisar}>
              <p className={styles.ajuda}>Digite um nome em cada campo.</p>
              <ol className={styles.camposClientes} aria-label="Nomes dos clientes">
                {linhas.map((linha, indice) => {
                  const rotulo = `Cliente ${indice + 1}`;
                  const invalida = linhaInvalida === linha.id;
                  return <li className={styles.campoCliente} key={linha.id}>
                    <div className={styles.nomeCliente}>
                      <label htmlFor={idDoCampo(linha.id)}>{rotulo}</label>
                      <input id={idDoCampo(linha.id)} value={linha.nome} maxLength={200}
                        placeholder={indice === 0 ? "Ex.: Café da Praça" : "Nome do cliente"}
                        aria-invalid={invalida} aria-describedby={invalida ? `${idDaTela}-erro-nome` : undefined}
                        onChange={evento => {
                          const nome = evento.target.value;
                          setLinhas(atuais => atuais.map(item => item.id === linha.id ? { ...item, nome } : item));
                          if (invalida && nome.trim()) setLinhaInvalida(null);
                        }}
                        onPaste={evento => {
                          const colado = evento.clipboardData.getData("text").trimEnd();
                          if (!/[\r\n\t]/.test(colado)) return;
                          evento.preventDefault();
                          setTextoColado(atual => atual.trim() ? `${atual.trimEnd()}\n${colado}` : colado);
                          abrirColagem();
                        }} />
                      {invalida && <p className={styles.erro} role="alert" id={`${idDaTela}-erro-nome`}>
                        {linhas.length > 1 ? "Preencha o nome ou remova esta linha." : "Digite o nome do cliente."}
                      </p>}
                    </div>
                    {linhas.length > 1 && <button type="button" className={styles.link} aria-label={`Remover ${rotulo}`}
                      onClick={() => removerCampo(linha.id)}>Remover</button>}
                  </li>;
                })}
              </ol>
              <div className={styles.ferramentas}>
                <button type="button" className={styles.maisCliente} onClick={adicionarCampo}
                  disabled={linhas.length >= LIMITE_DE_CLIENTES}><span aria-hidden="true">+</span> Mais um cliente</button>
                {!colagemAberta && <button type="button" className={onboarding.link} id={`${idDaTela}-abrir-colagem`}
                  onClick={abrirColagem}>Colar lista da planilha</button>}
              </div>
              {colagemAberta && <div className={styles.colagem}>
                <label className={onboarding.campo} htmlFor={`${idDaTela}-nomes-colados`}>Nomes da planilha
                  <textarea id={`${idDaTela}-nomes-colados`} ref={campoEmLote} rows={4} value={textoColado}
                    placeholder={"Café da Praça\nClínica Horizonte\nBarbearia Central"}
                    aria-invalid={Boolean(erroColagem)} aria-describedby={`${idDaTela}-ajuda-colagem${erroColagem ? ` ${idDaTela}-erro-colagem` : ""}`}
                    onChange={evento => { setTextoColado(evento.target.value); setErroColagem(""); }} />
                </label>
                <p className={styles.ajuda} id={`${idDaTela}-ajuda-colagem`}>Cole um nome por linha ou uma planilha com as colunas Cliente, Plataforma, ID da conta e Documento.</p>
                {erroColagem && <p className={styles.erro} id={`${idDaTela}-erro-colagem`} role="alert">{erroColagem}</p>}
                <div className={styles.ferramentas}>
                  <button type="button" className={styles.maisCliente} onClick={adicionarColagem}>Adicionar nomes da lista</button>
                  <button type="button" className={onboarding.link} onClick={() => {
                    setTextoColado(""); setErroColagem(""); setColagemAberta(false);
                    requestAnimationFrame(() => document.getElementById(`${idDaTela}-abrir-colagem`)?.focus());
                  }}>Cancelar colagem</button>
                  {!textoColado.trim() && <button type="button" className={onboarding.link} onClick={() => {
                    setTextoColado(EXEMPLO); setErroColagem(""); campoEmLote.current?.focus();
                  }}>Usar 20 nomes de exemplo</button>}
                </div>
              </div>}
              <div className={`${onboarding.acoesConvite} ${styles.acoes} ${linhas.length > MAX_LINHAS_RESUMO ? styles.rodapeLongo : ""}`}>
                <button type="submit" className={onboarding.primario}>{linhas.length === 1 ? "Revisar cliente" : "Revisar clientes"}</button>
              </div>
            </form>
          </> : <>
    <h1 ref={titulo} tabIndex={-1}>{descreverClientes(linhas.length)} para adicionar</h1>
    <p className={onboarding.ajuda}>Confira os nomes. Na carteira, você escolhe quais clientes configurar primeiro.</p>
    {faltaNome && <p className={styles.alerta} role="status">Preencha ou retire os clientes sem nome para continuar.</p>}
    {temDocumentoInvalido && <p className={styles.alerta} role="status">Corrija ou retire os documentos com erro antes de continuar.</p>}
    {repetidos.size > 0 && <p className={styles.alerta} role="status">Há nomes repetidos. Confira se são clientes diferentes.</p>}

    <ul className={styles.lista} aria-label="Clientes para revisão">
      {visiveis.map(cliente => {
        const nome = cliente.nome.trim();
        const detalhes = [CANAIS[cliente.canal], cliente.contaId].filter(Boolean).join(" · ");
        return <li key={cliente.id}>
          <div className={styles.linha}>
            <div className={styles.dados}>
              <strong>{nome || "Cliente sem nome"}</strong>
              {repetidos.has(nomeComparavel(nome)) && <span className={styles.repetido}>Nome repetido</span>}
              {documentoDaEntradaInvalido(cliente) && <span className={styles.erro}>CPF ou CNPJ inválido</span>}
              {detalhes && <span className={styles.detalhes}>{detalhes}</span>}
            </div>
            {edicao?.id !== cliente.id && <button type="button" id={`${idDaTela}-editar-${cliente.id}`} className={styles.link}
              aria-label={`Editar ${nome || "cliente sem nome"}`} disabled={Boolean(edicao)}
              onClick={() => { setErro(""); setEdicao(cliente); }}>Editar</button>}
          </div>
          {edicao?.id === cliente.id && <form className={styles.edicao} onSubmit={evento => salvarEdicao(evento, edicao)}>
            <label className={styles.nomeEdicao}>Nome do cliente
              <input autoFocus value={edicao.nome} maxLength={200} aria-invalid={Boolean(erro)}
                aria-describedby={erro ? `${idDaTela}-erro-edicao` : undefined}
                onChange={evento => { setErro(""); setEdicao({ ...edicao, nome: evento.target.value }); }} />
            </label>
            <label>Plataforma de anúncios
              <select value={edicao.canal} onChange={evento => setEdicao({ ...edicao, canal: evento.target.value as CanalDeAnuncio })}>
                <option value="a_confirmar">Escolher depois</option>
                <option value="meta">Meta</option>
                <option value="google">Google Ads</option>
              </select>
            </label>
            <label>ID da conta (opcional)
              <input value={edicao.contaId} maxLength={200} onChange={evento => setEdicao({ ...edicao, contaId: evento.target.value })} />
            </label>
            {edicao.documento !== undefined && <label>CPF ou CNPJ (opcional)
              <input name="documento" value={edicao.documento} autoCapitalize="characters" spellCheck={false}
                onChange={evento => { setErro(""); setEdicao({ ...edicao, documento: evento.target.value }); }} />
            </label>}
            {erro && <p className={styles.erro} id={`${idDaTela}-erro-edicao`} role="alert">{erro}</p>}
            <div className={styles.acoesEdicao}>
              <button type="submit" className={onboarding.primario}>Salvar alteração</button>
              <button type="button" className={styles.link} onClick={() => fecharEdicao(cliente.id)}>Cancelar</button>
              <button type="button" className={styles.retirar} onClick={() => retirarDaLista(cliente.id)}>Retirar da lista</button>
            </div>
          </form>}
        </li>;
      })}
    </ul>
    {temMais && <button type="button" className={`${styles.link} ${styles.mostrar}`} aria-expanded={mostrarTodos}
      onClick={evento => {
        const botao = evento.currentTarget;
        if (mostrarTodos) requestAnimationFrame(() => botao.scrollIntoView({ block: "nearest" }));
        setMostrarTodos(!mostrarTodos);
      }} disabled={Boolean(edicao)}>{mostrarTodos ? "Mostrar menos" : `Ver todos os ${linhas.length} clientes`}</button>}

    {linhas.length > vagasDisponiveis && <p className="form-warning" role="status">
      Você tem {vagasDisponiveis} {vagasDisponiveis === 1 ? "vaga disponível" : "vagas disponíveis"}. Reduza a lista ou compre mais vagas para incluir todos.
    </p>}
    <div className={`${onboarding.acoesConvite} ${styles.acoes}`}>
      <button type="button" className={onboarding.primario} disabled={faltaNome || temDocumentoInvalido || Boolean(edicao) || linhas.length > vagasDisponiveis}
        onClick={() => {
          if (faltaNome || temDocumentoInvalido || linhas.length > vagasDisponiveis) return;
          setClientes([...clientes, ...linhas]); setLinhas([linhaVazia(proximoId.current++)]); irPara("carteira");
        }}>{`Adicionar ${descreverClientes(linhas.length)} à carteira`}</button>
      {linhas.length > vagasDisponiveis && <a className={onboarding.link} href="/contratar" target="_blank" rel="noopener">Comprar mais vagas</a>}
      <button type="button" className={styles.link} disabled={Boolean(edicao)} onClick={() => irPara("entrada")}>Voltar ao preenchimento</button>
    </div>
          </>}
        </section>
        <div className={styles.saida}>
          <button type="button" className={onboarding.link} onClick={() => irPara("carteira")}>
            {clientes.length ? "Voltar à carteira" : "Configurar depois e ir para a carteira"}
          </button>
        </div>
      </div>
    </div>
  </main></div>;
}

/** Destino demonstrativo montado no mesmo Casco do Início da agência. */
export function CarteiraDaPrevia() {
  const contexto = useContext(CarteiraLocal);
  const [busca, setBusca] = useState("");
  const [selecao, setSelecao] = useState<{ clienteId: number; plataformas: Plataforma[] } | null>(null);
  const [idFichaAberta, setIdFichaAberta] = useState<number | null>(null);
  const [idOnboarding, setIdOnboarding] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const topo = useRef<HTMLDivElement>(null);
  const botaoDaFicha = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { topo.current?.focus(); }, []);
  if (!contexto) return null;

  const { clientes, contas, fichas, vagasContratadas, vagasDisponiveis: disponiveis, implantacao,
    adicionar, configurar, salvarFicha, registrar, abrirMesa, salvarBriefing, agendar } = contexto;
  const encontrados = clientes.filter(cliente => nomeComparavel(cliente.nome).includes(nomeComparavel(busca)));

  function fecharFicha() {
    setIdFichaAberta(null);
    botaoDaFicha.current?.focus();
  }

  const registroAberto = implantacao.registros.find(item => item.clienteId === idOnboarding);
  const fichaDoOnboarding = registroAberto && fichas[registroAberto.clienteId];
  if (registroAberto && fichaDoOnboarding) return <OnboardingDaAgencia registro={registroAberto} ficha={fichaDoOnboarding}
    gestor={registroAberto.gestorId === GESTOR_DA_PREVIA.id ? GESTOR_DA_PREVIA.nome : undefined}
    salvar={briefing => salvarBriefing(registroAberto.clienteId, briefing)}
    agendar={momento => agendar(registroAberto.clienteId, momento)} voltar={() => setIdOnboarding(null)} />;

  return <div ref={topo} tabIndex={-1} className={`${agencia.raiz} ${styles.carteira}`}>
    <div className={styles.barraPrevia}><span>Prévia local · dados e integrações simulados</span>
      <button type="button" className={agencia.link} onClick={abrirMesa}>Ver Mesa do gestor</button></div>
    <CabecalhoAgencia titulo="Carteira de clientes" descricao="Acompanhe seus clientes e configure as contas que vão usar suas vagas."
      acao={disponiveis > 0 ? <button type="button" className="cta" onClick={adicionar}>Adicionar clientes</button>
        : <a className="cta" href="/contratar" target="_blank" rel="noopener">Comprar mais vagas</a>} />
    <p className={`${agencia.estado} ${styles.contagem}`} aria-live="polite">
      <span><strong>{descreverClientes(clientes.length)}</strong> na carteira</span>
      <span><strong>{disponiveis} de {vagasContratadas}</strong> vagas disponíveis</span>
    </p>
    {aviso && <p className="form-notice" role="status">{aviso}</p>}
    {!clientes.length ? <div className={agencia.vazio}>
      <h2>Adicione seu primeiro cliente</h2>
      <p>Você pode começar com um nome ou colar uma lista da sua planilha.</p>
    </div> : <>
      <div className={agencia.filtros}><label className={agencia.busca}>Buscar cliente
        <input type="search" value={busca} onChange={evento => setBusca(evento.target.value)} placeholder="Nome do cliente" />
      </label></div>
      {encontrados.length ? <ul className={styles.lista} aria-label="Clientes da carteira">
        {encontrados.map(cliente => {
          const vinculadas = contas[cliente.id] ?? [];
          const registro = implantacao.registros.find(item => item.clienteId === cliente.id);
          const ativas = selecao?.clienteId === cliente.id ? selecao.plataformas : null;
          const vagasParaSelecao = disponiveis + (vinculadas.length ? 0 : 1);
          const podeConfigurar = !registro && vinculadas.length < 2 && vagasParaSelecao > 0;
          const opcoes: Plataforma[] = cliente.canal === "google" ? ["google", "meta"] : ["meta", "google"];
          const ficha = fichas[cliente.id];
          const fichaAberta = idFichaAberta === cliente.id;
          const dadosBasicos = ficha && [ficha.nomeLegal,
            ficha.municipioId && (ficha.site || ficha.instagram) ? "Ficha preenchida" : "Ficha incompleta",
            ficha.documento ? `${ficha.tipoDocumento.toUpperCase()} informado` : "Documento pendente",
            [ficha.cidade, ficha.uf].filter(Boolean).join(" / ")].filter(Boolean).join(" · ");
          return <li key={cliente.id}>
            <div className={`${styles.linha} ${styles.linhaCarteira}`}>
              <div className={styles.dados}><strong>{cliente.nome}</strong>
                <span className={styles.detalhes}>{dadosBasicos || "Ficha do anunciante pendente"}</span>
                <span className={styles.detalhes}>{vinculadas.length
                  ? `Plataformas planejadas · ${vinculadas.map(plataforma => CANAIS[plataforma]).join(" e ")}`
                  : "Escolha onde este cliente vai anunciar"}</span>
                {registro && <span className={styles.detalhes}>{estadoDaImplantacao(registro)}</span>}
              </div>
              <div className={styles.acoesCarteira}>
                {registro ? <button type="button" className={agencia.secundario} onClick={() => setIdOnboarding(cliente.id)}>
                  {registro.reuniao ? "Ver reunião" : registro.briefing.concluido ? "Agendar reunião"
                    : Object.keys(registro.briefing.negocio).length ? "Continuar onboarding" : "Iniciar onboarding"}
                </button> : ficha?.municipioId && vinculadas.length > 0 && <button type="button" className={agencia.secundario} onClick={() => registrar(cliente)}>
                  Concluir registro
                </button>}
                <button type="button" className={agencia.link} aria-expanded={fichaAberta}
                  aria-label={`${fichaAberta ? "Fechar ficha" : ficha ? "Editar ficha" : "Preencher ficha"} de ${cliente.nome}`}
                  onClick={evento => {
                    botaoDaFicha.current = evento.currentTarget;
                    setSelecao(null);
                    setIdFichaAberta(fichaAberta ? null : cliente.id);
                  }}>{fichaAberta ? "Fechar ficha" : ficha ? "Editar ficha" : "Preencher ficha"}</button>
                {podeConfigurar && <button type="button" className={agencia.link} aria-expanded={Boolean(ativas)}
                  aria-label={`${ativas ? "Fechar configuração de" : vinculadas.length ? "Adicionar plataforma para" : "Configurar conta de"} ${cliente.nome}`}
                  onClick={() => {
                    setIdFichaAberta(null);
                    setSelecao(ativas ? null : { clienteId: cliente.id, plataformas: [] });
                  }}>{ativas ? "Fechar plataformas" : vinculadas.length ? "Adicionar plataforma" : "Escolher plataformas"}</button>}
              </div>
            </div>
            {fichaAberta && <FichaDoAnunciante nome={cliente.nome} inicial={ficha ?? fichaDaColagem(cliente.documento)} fechar={fecharFicha}
              salvar={novaFicha => {
                salvarFicha(cliente.id, novaFicha);
                setAviso(`Ficha de ${cliente.nome} salva na prévia.`);
                fecharFicha();
              }} />}
            {ativas && podeConfigurar && <form className={styles.configurar} onSubmit={evento => {
              evento.preventDefault();
              if (!ativas.length || ativas.length > vagasParaSelecao) return;
              configurar(cliente.id, ativas);
              setSelecao(null);
              setAviso(`${cliente.nome}: ${ativas.map(plataforma => CANAIS[plataforma]).join(" e ")} ${ativas.length === 1 ? "selecionado" : "selecionados"}. Os acessos serão conferidos na reunião.`);
            }}>
              <fieldset className={styles.plataformas}>
                <legend>Onde {cliente.nome} vai anunciar?</legend>
                <p>Planeje uma conta por plataforma. A primeira já usa a vaga reservada para o cliente.</p>
                {opcoes.map(opcao => {
                  const jaVinculada = vinculadas.includes(opcao);
                  return <label key={opcao}>
                    <input type="checkbox" checked={jaVinculada || ativas.includes(opcao)} disabled={jaVinculada}
                      onChange={evento => setSelecao({ clienteId: cliente.id, plataformas: evento.target.checked
                        ? [...ativas, opcao] : ativas.filter(plataforma => plataforma !== opcao) })} />
                    <span>{CANAIS[opcao]}{jaVinculada && <small>Já selecionada</small>}</span>
                  </label>;
                })}
              </fieldset>
              <p className={ativas.length > vagasParaSelecao ? "form-warning" : styles.resumoVagas} role="status">
                {ativas.length > vagasParaSelecao
                  ? "Só cabe mais uma conta para este cliente. Desmarque uma plataforma ou compre outra vaga."
                  : `${vinculadas.length + ativas.length} ${vinculadas.length + ativas.length === 1 ? "conta planejada" : "contas planejadas"}`}
              </p>
              <button type="submit" className="cta" disabled={!ativas.length || ativas.length > vagasParaSelecao}>Salvar plataformas</button>
            </form>}
          </li>;
        })}
      </ul> : <p className={agencia.nota} role="status">Nenhum cliente com esse nome.</p>}
      {disponiveis === 0 && <p className="form-warning">Todas as vagas estão reservadas. Compre mais vagas para adicionar clientes ou uma segunda conta.</p>}
    </>}
  </div>;
}

export function MesaImplantacaoPrevia({ hojeInicial }: { hojeInicial: string }) {
  const contexto = useContext(CarteiraLocal);
  if (!contexto) return null;
  const { implantacao, fichas, abrirCarteira, concluirReuniao } = contexto;
  return <ImplantacoesDaMesa registros={implantacao.registros} gestorId={GESTOR_DA_PREVIA.id} fichas={fichas}
    hojeInicial={hojeInicial} concluirReuniao={concluirReuniao} voltarCarteira={abrirCarteira} />;
}
