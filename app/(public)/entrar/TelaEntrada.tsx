"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CriteriosSenha } from "@/components/ui/CriteriosSenha";
import { IconeVisibilidadeSenha as IconeVisibilidade } from "@/components/ui/IconeVisibilidadeSenha";
import { EntradaEditorial } from "@/components/ui/EntradaEditorial";
import { SITE_PUBLICO_ORIGEM } from "@/lib/site-publico";
import { forcaDaSenha } from "@/lib/auth-senha";
import { lerDocumentoContratante } from "@/lib/contratacao/documento-contratante";
import type { AuthActionState } from "./actions";
import { EsperaFormulario, useEsperaFormulario, useFocoResultado } from "./EsperaFormulario";
import { executarComFeedback } from "./acao-local";

const initialState: AuthActionState = {};

type AcaoAuth = (estado: AuthActionState, dados: FormData) => Promise<AuthActionState>;

/** Mesma interface na rota real e na bancada; a bancada injeta ações sem rede. */
export function TelaEntrada({
  mode, next = "", adicionar = false, caminhoDaEntrada = "/entrar", signUpAction, signInAction,
}: {
  mode: "cadastro" | "login";
  next?: string;
  adicionar?: boolean;
  caminhoDaEntrada?: string;
  signUpAction: AcaoAuth;
  signInAction: AcaoAuth;
}) {
  const [nomeCadastro, setNomeCadastro] = useState("");
  const [whatsappCadastro, setWhatsappCadastro] = useState("");
  const [emailCadastro, setEmailCadastro] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [senhaNova, setSenhaNova] = useState("");
  const [senhaRepetida, setSenhaRepetida] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarRepeticao, setMostrarRepeticao] = useState(false);
  const [emailLogin, setEmailLogin] = useState("");
  const cnpjInvalido = cnpj.replace(/[.\-/\s]/g, "").length >= 11 && !lerDocumentoContratante(cnpj);
  const forca = forcaDaSenha(senhaNova);
  const repeticaoDiferente = senhaRepetida.length > 0 && senhaNova !== senhaRepetida;
  const destino = (modo: "cadastro" | "login") => {
    const busca = new URLSearchParams({ modo });
    if (next) busca.set("next", next);
    if (adicionar) busca.set("adicionar", "1");
    return `${caminhoDaEntrada}?${busca.toString()}`;
  };

  const [signUpState, signUpFormAction, signUpPending] = useActionState(
    async (anterior: AuthActionState, dados: FormData) => {
      // Não repete uma conclusão se um envio já estiver enfileirado.
      if (anterior.message && !anterior.error) return anterior;
      return executarComFeedback(()=>signUpAction(anterior, dados),{error:"Não foi possível confirmar a solicitação. Confira seu e-mail ou tente entrar antes de solicitar outro cadastro."});
    },
    initialState,
  );
  const [signInState, signInFormAction, signInPending] = useActionState(
    (anterior:AuthActionState,dados:FormData)=>executarComFeedback(()=>signInAction(anterior,dados),{error:"Não foi possível confirmar o acesso. Seu e-mail foi preservado; tente entrar novamente."}),
    initialState,
  );

  const envioTravado = useRef(false);
  const esperaCadastro = useEsperaFormulario(signUpPending);
  const esperaLogin = useEsperaFormulario(signInPending);
  const erroLogin = useFocoResultado(signInPending,signInState.error);
  const tituloConfirmacao = useRef<HTMLHeadingElement>(null);
  const erroCadastro = useRef<HTMLParagraphElement>(null);
  const cadastroConcluido = Boolean(signUpState.message && !signUpState.error);

  useEffect(() => {
    if (!signUpPending) envioTravado.current = false;
    if (mode !== "cadastro" || signUpPending) return;
    const alvo = cadastroConcluido ? tituloConfirmacao.current : erroCadastro.current;
    if (alvo) {
      alvo.focus({ preventScroll: true });
      (cadastroConcluido ? alvo.parentElement : alvo)?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [mode, signUpState, signUpPending, cadastroConcluido]);

  return (
    <EntradaEditorial>
        {!(mode === "cadastro" && cadastroConcluido) && <nav className="entrada-modos" aria-label="Acesso à conta">
          <a href={destino("login")} aria-current={mode === "login" ? "page" : undefined}>Entrar</a>
          <a href={destino("cadastro")} aria-current={mode === "cadastro" ? "page" : undefined}>Primeiro acesso</a>
        </nav>}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {mode === "cadastro" && (cadastroConcluido ? "Solicitação recebida. Confira seu e-mail para o próximo passo." : signUpPending ? "Enviando sua solicitação. Aguarde." : "")}
        </p>
        {mode === "cadastro" ? cadastroConcluido ? (
          <div className="entrada-confirmacao">
            <span className="entrada-confirmacao-icone" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8" /></svg>
            </span>
            <h1 ref={tituloConfirmacao} tabIndex={-1} aria-describedby="cadastro-orientacao cadastro-proximo-passo">Confira seu e-mail.</h1>
            <p id="cadastro-orientacao">{signUpState.message}</p>
            <p id="cadastro-proximo-passo" className="entrada-confirmacao-proximo">Após confirmar pelo link, entre com seu e-mail e senha para continuar.</p>
            <a className="cta" href={destino("login")}>Ir para entrar</a>
            <a className="entrada-voltar" href="/recuperar">Já tenho conta e esqueci minha senha</a>
          </div>
        ) : (
          <>
            <h1>Vamos criar seu acesso.</h1>
            <p className="entrada-introducao">{next.startsWith("/acesso-contratado/")
              ? "Use o e-mail e o CPF ou CNPJ conferidos pela equipe na sua contratação. Depois de confirmar seu e-mail, volte ao link recebido para abrir seu negócio."
              : "O primeiro acesso é liberado após a aprovação da compra. Use o e-mail e o CPF ou CNPJ do contratante informados no pedido."}</p>

            {!signUpPending && signUpState.error && <p ref={erroCadastro} tabIndex={-1} className="form-error" role="alert">{signUpState.error}</p>}

            <form action={signUpFormAction} aria-busy={signUpPending} onSubmit={evento => {
              if (!esperaCadastro.permitir(evento)) return;
              // Trava síncrona também cobre Enter/duplo clique antes do próximo render.
              if (envioTravado.current || signUpPending || cadastroConcluido) {
                evento.preventDefault();
                return;
              }
              envioTravado.current = true;
            }}>
              <input type="hidden" name="next" value={next} />
              <div className="field">
                <label htmlFor="nome">Seu nome</label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  placeholder="Como você gosta de ser chamado?"
                  autoComplete="name"
                  value={nomeCadastro}
                  onChange={evento => setNomeCadastro(evento.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="whatsapp">Seu WhatsApp</label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  placeholder="(11) 91234-5678"
                  autoComplete="tel"
                  value={whatsappCadastro}
                  onChange={evento => setWhatsappCadastro(evento.target.value)}
                  required
                />
                <p className="note">
                  É por aqui que a gente avisa quando algo precisa de você. Usamos só para
                  isso — nada de spam, nada de vender sua lista.
                </p>
              </div>
              <div className="field">
                <span className="entrada-flutuante">
                <input
                  id="email-cadastro"
                  name="email"
                  type="email"
                  placeholder=" "
                  autoComplete="email"
                  value={emailCadastro}
                  onChange={evento => setEmailCadastro(evento.target.value)}
                  required
                />
                <label htmlFor="email-cadastro">Seu melhor e-mail</label>
                </span>
              </div>
              <div className="field">
                <label htmlFor="cnpj-cadastro">CPF ou CNPJ do contratante</label>
                <input id="cnpj-cadastro" name="cnpj" type="text" autoCapitalize="characters"
                  minLength={11} maxLength={18} value={cnpj}
                  onChange={evento => setCnpj(evento.target.value)}
                  placeholder="CPF ou CNPJ usado na compra" autoComplete="off"
                  aria-invalid={cnpjInvalido} aria-describedby="cnpj-ajuda" required />
                {cnpjInvalido && <p className="entrada-validacao entrada-validacao-erro" id="cnpj-ajuda" role="status">Confira os 11 dígitos do CPF ou os 14 caracteres do CNPJ.</p>}
                {!cnpjInvalido && <p className="note" id="cnpj-ajuda">Use o CPF ou CNPJ do contratante informado no pedido, com ou sem pontuação.</p>}
                <p className="note">Um login pode acessar mais de um negócio. O documento não junta os cadastros.</p>
              </div>
              <div className="field">
                <span className="entrada-campo-senha entrada-flutuante"><input
                  id="senha-cadastro" name="senha" type={mostrarSenha ? "text" : "password"}
                  placeholder=" " autoComplete="new-password"
                  value={senhaNova} onChange={evento => setSenhaNova(evento.target.value)}
                  aria-describedby="forca-senha criterios-senha" required
                /><label htmlFor="senha-cadastro">Crie uma senha</label><button type="button" aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha} onClick={() => setMostrarSenha(valor => !valor)}>
                  <IconeVisibilidade visivel={mostrarSenha} /></button></span>
                {forca !== "vazia" && <div className={`entrada-forca entrada-forca-${forca}`} id="forca-senha" role="status">
                  <span aria-hidden="true"><i /><i /><i /></span>
                  <strong>{forca === "forte" ? "Critérios atendidos" : "Confira os critérios da senha"}</strong>
                  {forca !== "forte" && <small>Inclua os itens abaixo para criar o acesso.</small>}
                </div>}
                <CriteriosSenha senha={senhaNova} id="criterios-senha" />
              </div>
              <div className="field">
                <span className="entrada-campo-senha entrada-flutuante"><input
                  id="senha-confirmar-cadastro" name="confirmarSenha"
                  type={mostrarRepeticao ? "text" : "password"}
                  placeholder=" " autoComplete="new-password"
                  value={senhaRepetida} onChange={evento => setSenhaRepetida(evento.target.value)}
                  aria-invalid={repeticaoDiferente}
                  aria-describedby={repeticaoDiferente ? "confirmacao-senha" : undefined} required
                /><label htmlFor="senha-confirmar-cadastro">Repita a senha</label><button type="button" aria-label={mostrarRepeticao ? "Ocultar confirmação" : "Mostrar confirmação"}
                  aria-pressed={mostrarRepeticao} onClick={() => setMostrarRepeticao(valor => !valor)}>
                  <IconeVisibilidade visivel={mostrarRepeticao} /></button></span>
                {repeticaoDiferente && <p className="entrada-validacao entrada-validacao-erro" id="confirmacao-senha" role="status">As senhas estão diferentes.</p>}
              </div>
              <Button type="submit" disabled={signUpPending || cnpjInvalido || forca !== "forte" || senhaNova !== senhaRepetida}>
                {signUpPending ? "Enviando solicitação…" : "Criar minha conta"}
              </Button>
              <EsperaFormulario pendente={signUpPending} fase={esperaCadastro.fase}
                lenta="Conferindo sua contratação e solicitando o acesso. Aguarde a resposta."
                longa="O serviço de acesso ainda não respondeu. Seus dados continuam aqui. Evite enviar outra solicitação enquanto aguardamos." />
            </form>

            <p className="entrada-ajuda">Ainda não contratou? <a href={`${SITE_PUBLICO_ORIGEM}/#plano`}>Conheça o plano V2G.</a></p>
          </>
        ) : (
          <>
            <h1>Bom te ver de novo.</h1>
            <p className="entrada-introducao">Entre para acompanhar seus anúncios e os próximos passos do seu negócio.</p>

            {!signInPending && signInState.error && <p ref={erroLogin} tabIndex={-1} className="form-error" role="alert">{signInState.error}</p>}

            <form action={signInFormAction} aria-busy={signInPending} onSubmit={e=>{esperaLogin.permitir(e);}}>
              <input type="hidden" name="next" value={next} />
              <div className="field">
                <span className="entrada-flutuante">
                <input
                  id="email-login"
                  name="email"
                  type="email"
                  placeholder=" "
                  autoComplete="email"
                  value={emailLogin} onChange={e=>setEmailLogin(e.target.value)}
                  required
                />
                <label htmlFor="email-login">E-mail</label>
                </span>
              </div>
              <div className="field">
                <span className="entrada-campo-senha entrada-flutuante">
                <input
                  id="senha-login"
                  name="senha"
                  type={mostrarSenha ? "text" : "password"}
                  placeholder=" "
                  autoComplete="current-password"
                  required
                />
                <label htmlFor="senha-login">Senha</label>
                <button type="button" aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha} onClick={() => setMostrarSenha(valor => !valor)}>
                  <IconeVisibilidade visivel={mostrarSenha} />
                </button>
                </span>
                <div className="entrada-recuperar"><a href="/recuperar">Esqueci minha senha</a></div>
              </div>
              <Button type="submit" disabled={signInPending}>
                {signInPending ? "Entrando…" : "Entrar"}
              </Button>
              <EsperaFormulario pendente={signInPending} fase={esperaLogin.fase}
                lenta="Conferindo seu acesso. Aguarde sem enviar novamente."
                longa="O serviço de acesso está demorando a responder. Seu e-mail continua no formulário; aguardamos a confirmação para abrir o negócio." />
            </form>

            <p className="entrada-ajuda">Já contratou e ainda não tem acesso? <a href={destino("cadastro")}>Crie sua conta.</a></p>
          </>
        )}
    </EntradaEditorial>
  );
}
