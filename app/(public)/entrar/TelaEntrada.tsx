"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconeVisibilidadeSenha as IconeVisibilidade } from "@/components/ui/IconeVisibilidadeSenha";
import { EntradaEditorial } from "@/components/ui/EntradaEditorial";
import { TAMANHO_MINIMO_SENHA, validarNovaSenha } from "@/lib/auth-senha";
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
  const [verificar, setVerificar] = useState({ documento: false, senha: false, repeticao: false });
  const documentoInvalido = Boolean(cnpj && !lerDocumentoContratante(cnpj));
  const erroSenha = senhaNova ? validarNovaSenha(senhaNova, senhaNova) : null;
  const repeticaoDiferente = Boolean(senhaRepetida && senhaNova !== senhaRepetida);
  const erroDoDocumentoVisivel = verificar.documento && documentoInvalido;
  const erroDaSenhaVisivel = verificar.senha && Boolean(erroSenha);
  const erroDaRepeticaoVisivel = verificar.repeticao && repeticaoDiferente;
  const acessoContratado = next.startsWith("/acesso-contratado/");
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

  const esperaCadastro = useEsperaFormulario(signUpPending);
  const esperaLogin = useEsperaFormulario(signInPending);
  const erroLogin = useFocoResultado(signInPending,signInState.error);
  const tituloConfirmacao = useRef<HTMLHeadingElement>(null);
  const erroCadastro = useRef<HTMLParagraphElement>(null);
  const cadastroConcluido = Boolean(signUpState.message && !signUpState.error);

  useEffect(() => {
    if (mode !== "cadastro" || signUpPending) return;
    const alvo = cadastroConcluido ? tituloConfirmacao.current : erroCadastro.current;
    if (alvo) {
      alvo.focus({ preventScroll: true });
      (cadastroConcluido ? alvo.parentElement : alvo)?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [mode, signUpState, signUpPending, cadastroConcluido]);

  return (
    <EntradaEditorial primeiroAcesso={mode === "cadastro" ? { entrarHref: destino("login"), confirmacao: cadastroConcluido } : undefined}>
        {mode === "login" && <nav className="entrada-modos" aria-label="Acesso à conta">
          <a href={destino("login")} aria-current="page">Entrar</a>
          <a href={destino("cadastro")}>Primeiro acesso</a>
        </nav>}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {mode === "cadastro" && (cadastroConcluido ? "Solicitação recebida. Confira seu e-mail para o próximo passo." : signUpPending ? "Enviando sua solicitação. Aguarde." : "")}
        </p>
        {mode === "cadastro" ? cadastroConcluido ? (
          <div className="entrada-confirmacao">
            <span className="entrada-confirmacao-icone" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
            </span>
            <h1 ref={tituloConfirmacao} tabIndex={-1} aria-describedby="cadastro-orientacao cadastro-proximo-passo">Confira seu e-mail</h1>
            <p id="cadastro-orientacao">{signUpState.message}</p>
            <p id="cadastro-proximo-passo" className="entrada-confirmacao-proximo">{acessoContratado
              ? "Depois de confirmar o e-mail, volte ao link da contratação para abrir seu negócio."
              : "Depois de confirmar o e-mail, entre com o mesmo endereço e a senha que você criou."}</p>
            <a className="cta" href={destino("login")}>Ir para o login</a>
            <div className="entrada-confirmacao-ajuda">
              <p>O link não chegou?</p>
              <a href={destino("cadastro")}>Conferir dados do cadastro</a>
              <a href="/recuperar">Recuperar senha</a>
            </div>
          </div>
        ) : (
          <>
            <h1>Crie sua conta</h1>
            <p className="entrada-introducao">{acessoContratado
              ? "Use os dados que a equipe conferiu na sua contratação."
              : "Use o e-mail e o documento do pedido aprovado."}</p>

            {!signUpPending && signUpState.error && <p ref={erroCadastro} tabIndex={-1} className="form-error" role="alert">{signUpState.error}</p>}

            <form action={signUpFormAction} aria-busy={signUpPending} onSubmit={evento => {
              if (signUpPending || cadastroConcluido) {
                evento.preventDefault();
                return;
              }
              const campoComErro = documentoInvalido ? "cnpj" : erroSenha ? "senha" : repeticaoDiferente ? "confirmarSenha" : null;
              if (campoComErro) {
                evento.preventDefault();
                setVerificar({ documento: true, senha: true, repeticao: true });
                (evento.currentTarget.elements.namedItem(campoComErro) as HTMLInputElement | null)?.focus();
                return;
              }
              esperaCadastro.permitir(evento);
            }}>
              <input type="hidden" name="next" value={next} />
              <fieldset className="entrada-grupo-cadastro">
                <legend>Dados da contratação</legend>
                <div className="entrada-grade-cadastro">
                  <div className="field">
                    <label htmlFor="email-cadastro">E-mail da contratação</label>
                    <input id="email-cadastro" name="email" type="email" autoComplete="email"
                      autoCapitalize="none" spellCheck={false} value={emailCadastro}
                      onChange={evento => setEmailCadastro(evento.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="cnpj-cadastro">CPF ou CNPJ do contratante</label>
                    <input id="cnpj-cadastro" name="cnpj" type="text" autoCapitalize="characters"
                      minLength={11} maxLength={18} value={cnpj} onChange={evento => setCnpj(evento.target.value)}
                      onBlur={() => setVerificar(atual => ({ ...atual, documento: true }))} autoComplete="off"
                      aria-invalid={erroDoDocumentoVisivel} aria-describedby="cnpj-ajuda" required />
                    <p id="cnpj-ajuda" className={erroDoDocumentoVisivel ? "entrada-validacao entrada-validacao-erro" : "note"}>
                      {erroDoDocumentoVisivel ? "Confira o CPF de 11 dígitos ou o CNPJ de 14 caracteres." : "Pode preencher com ou sem pontuação."}
                    </p>
                  </div>
                </div>
              </fieldset>
              <fieldset className="entrada-grupo-cadastro">
                <legend>Seu contato</legend>
                <div className="entrada-grade-cadastro">
                  <div className="field">
                    <label htmlFor="nome">Seu nome</label>
                    <input id="nome" name="nome" type="text" autoComplete="name" value={nomeCadastro}
                      onChange={evento => setNomeCadastro(evento.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="whatsapp">Seu WhatsApp com DDD</label>
                    <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel"
                      placeholder="(11) 91234-5678" value={whatsappCadastro}
                      onChange={evento => setWhatsappCadastro(evento.target.value)} required />
                  </div>
                </div>
              </fieldset>
              <fieldset className="entrada-grupo-cadastro">
                <legend>Senha de acesso</legend>
                <div className="entrada-grade-cadastro">
                  <div className="field">
                    <label htmlFor="senha-cadastro">Senha</label>
                    <span className="entrada-campo-senha">
                      <input id="senha-cadastro" name="senha" type={mostrarSenha ? "text" : "password"}
                        autoComplete="new-password" value={senhaNova} onChange={evento => setSenhaNova(evento.target.value)}
                        onBlur={() => setVerificar(atual => ({ ...atual, senha: true }))}
                        aria-invalid={erroDaSenhaVisivel} aria-describedby={erroDaSenhaVisivel ? "criterios-senha senha-erro" : "criterios-senha"} required />
                      <button type="button" aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                        aria-pressed={mostrarSenha} onClick={() => setMostrarSenha(valor => !valor)}>
                        <IconeVisibilidade visivel={mostrarSenha} />
                      </button>
                    </span>
                    {erroDaSenhaVisivel && <p id="senha-erro" className="entrada-validacao entrada-validacao-erro" role="status">{erroSenha}</p>}
                  </div>
                  <div className="field">
                    <label htmlFor="senha-confirmar-cadastro">Repita a senha</label>
                    <span className="entrada-campo-senha">
                      <input id="senha-confirmar-cadastro" name="confirmarSenha" type={mostrarRepeticao ? "text" : "password"}
                        autoComplete="new-password" value={senhaRepetida} onChange={evento => setSenhaRepetida(evento.target.value)}
                        onBlur={() => setVerificar(atual => ({ ...atual, repeticao: true }))} aria-invalid={erroDaRepeticaoVisivel}
                        aria-describedby={erroDaRepeticaoVisivel ? "confirmacao-senha" : undefined} required />
                      <button type="button" aria-label={mostrarRepeticao ? "Ocultar confirmação" : "Mostrar confirmação"}
                        aria-pressed={mostrarRepeticao} onClick={() => setMostrarRepeticao(valor => !valor)}>
                        <IconeVisibilidade visivel={mostrarRepeticao} />
                      </button>
                    </span>
                    {erroDaRepeticaoVisivel && <p className="entrada-validacao entrada-validacao-erro" id="confirmacao-senha" role="status">As senhas estão diferentes.</p>}
                  </div>
                </div>
                <p id="criterios-senha" className="entrada-regra-senha">{TAMANHO_MINIMO_SENHA} caracteres ou mais, com maiúscula, minúscula, número e símbolo.</p>
              </fieldset>
              <div className="entrada-enviar-cadastro">
                <Button type="submit" disabled={signUpPending}>
                  {signUpPending ? "Enviando solicitação…" : "Criar minha conta"}
                </Button>
                <p>O próximo passo é confirmar seu e-mail.</p>
              </div>
              <EsperaFormulario pendente={signUpPending} fase={esperaCadastro.fase}
                lenta="Conferindo sua contratação e solicitando o acesso. Aguarde a resposta."
                longa="O serviço de acesso ainda não respondeu. Seus dados continuam aqui. Evite enviar outra solicitação enquanto aguardamos." />
            </form>

            <p className="entrada-ajuda">Precisa de ajuda? <a href="https://wa.me/5521936182176" target="_blank" rel="noopener">Fale com a equipe no WhatsApp.</a></p>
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
