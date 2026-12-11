import { randomUUID } from "node:crypto";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { registrarErroAuth } from "@/lib/auth-errors";
import { vincularComprasAprovadas } from "@/lib/contratacao/vincular";
import { destinoLocalSeguro } from "@/lib/auth-destino";
import {
  CAMINHO_CONFIRMACAO_EMAIL, CAMINHO_COOKIE_CONFIRMACAO, cookieDaConfirmacaoEmail,
  tipoDeConfirmacaoEmail, tokenDeConfirmacaoEmail,
} from "@/lib/auth-confirmacao-email";

function respostaConfirmacao(origin: string, caminho: string) {
  const resposta = NextResponse.redirect(new URL(caminho, origin), 303);
  resposta.headers.set("Cache-Control", "private, no-store");
  resposta.headers.set("Referrer-Policy", "no-referrer");
  return resposta;
}

function opcoesCookieConfirmacao(origin: string) {
  return { path: CAMINHO_COOKIE_CONFIRMACAO, httpOnly: true, sameSite: "lax" as const, secure: origin.startsWith("https:") };
}

export async function POST(request: NextRequest) {
  const { origin } = new URL(request.url);
  if (request.headers.get("origin") !== origin) {
    return respostaConfirmacao(origin, CAMINHO_CONFIRMACAO_EMAIL);
  }

  const form = await request.formData().catch(() => null);
  const nomeCookie = cookieDaConfirmacaoEmail(form?.get("id"));
  const valor = nomeCookie ? request.cookies.get(nomeCookie)?.value : undefined;
  if (!nomeCookie || !valor) return respostaConfirmacao(origin, CAMINHO_CONFIRMACAO_EMAIL);

  const resultado = (caminho: string) => {
    const resposta = respostaConfirmacao(origin, caminho);
    resposta.cookies.set(nomeCookie, "", { ...opcoesCookieConfirmacao(origin), maxAge: 0 });
    return resposta;
  };
  let dados: { tokenHash?: unknown; type?: unknown; next?: unknown } | null;
  try { dados = JSON.parse(valor); }
  catch { return resultado(CAMINHO_CONFIRMACAO_EMAIL); }
  if (!tokenDeConfirmacaoEmail(dados?.tokenHash) || !tipoDeConfirmacaoEmail(dados?.type)) {
    return resultado(CAMINHO_CONFIRMACAO_EMAIL);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ type: dados.type, token_hash: dados.tokenHash });
  if (error || !data.user) {
    if (error) registrarErroAuth(error, "confirmacao", "/auth/confirmar");
    return resultado(CAMINHO_CONFIRMACAO_EMAIL);
  }

  await vincularComprasAprovadas(data.user);
  return resultado(destinoLocalSeguro(dados.next));
}

/**
 * Alvo do link enviado por e-mail (cadastro e recuperação de senha).
 *
 * ============================================================
 * O BUG DE 30/08/2026: A ROTA NÃO CHEGAVA A TENTAR.
 *
 * Ela lia só `token_hash`. O link que o Supabase estava mandando trazia
 * `?token=pkce_...&type=recovery` — outro nome de parâmetro. Então
 * `tokenHash` era `null`, o `if` era falso, e a requisição caía direto no
 * redirect de "inválido" **sem nunca falar com o Supabase**.
 *
 * É por isso que link novo, no mesmo navegador, um clique, dava inválido:
 * não era token expirado nem já usado. Ele não era verificado — era
 * descartado. E como o `registrarErroAuth` só rodava dentro do `if`, não
 * havia nem log para desmentir a hipótese do token expirado.
 *
 * A lição que fica no código: um `if` que decide entre "tentar" e
 * "recusar" precisa registrar os dois lados. O caminho que não tentava
 * era o único sem rastro, e foi o que aconteceu.
 * ============================================================
 *
 * AS TRÊS FORMAS, e por que todas as três:
 *
 *  1. `token_hash` + `type` → `verifyOtp`. É o template padrão do
 *     Supabase quando ele usa `{{ .TokenHash }}`.
 *  2. `token` + `type` → mesmo caminho. É o MESMO dado com outro nome de
 *     parâmetro; muda o template, não o valor. Era o caso que faltava.
 *  3. `code` → `exchangeCodeForSession`. É o PKCE completo: o link vai ao
 *     `/auth/v1/verify` do Supabase, ele verifica e redireciona para cá
 *     com `?code=`. Nesse caminho `verifyOtp` não serve.
 *
 * O prefixo `pkce_` no valor não decide qual função chamar — quem decide
 * é o NOME do parâmetro. `code` é código de autorização; `token` e
 * `token_hash` são hash de OTP, com ou sem o prefixo.
 *
 * ROUTE HANDLER, E ISSO IMPORTA: aqui o `cookieStore.set` funciona de
 * verdade. O `try/catch` silencioso do `lib/supabase/server.ts` existe
 * para Server Component, que não pode escrever cookie — se esta rota
 * fosse uma página, a sessão nasceria e se perderia na mesma requisição,
 * e o `/redefinir` não conseguiria chamar `auth.updateUser` depois.
 *
 * O PROXY RODA AQUI, E DEIXA PASSAR. Conferido em 31/08/2026: o
 * middleware deste projeto se chama `proxy.ts` — no Next 16 o
 * `middleware.ts` foi renomeado, mesmo mecanismo. O matcher dele pega
 * tudo que não é asset estático, então ele roda nesta rota; mas `/auth`
 * não está em `PROTECTED_PREFIXES`, e a requisição segue para cá sem
 * redirecionamento.
 *
 * Ele chama `supabase.auth.getUser()` antes, com o cliente dele. Isso
 * não atrapalha a troca: o cookie que vale é o que ESTA rota escreve, e
 * Route Handler pode escrever.
 *
 * (Procurar por `middleware.ts` e concluir que não há middleware é o
 * erro fácil aqui, e ele já foi cometido uma vez nesta investigação.)
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash") ?? searchParams.get("token");
  const code = searchParams.get("code");
  const type = searchParams.get("type") as EmailOtpType | null;
  const destinoPedido = searchParams.get("next");
  const next = destinoLocalSeguro(destinoPedido, type === "recovery" ? "/redefinir" : "/inicio");

  // A abertura do link de cadastro pode ser automática. A verificação fica no POST do botão.
  if (!code && tipoDeConfirmacaoEmail(type)) {
    if (!tokenDeConfirmacaoEmail(tokenHash)) return respostaConfirmacao(origin, CAMINHO_CONFIRMACAO_EMAIL);
    const id = randomUUID().replaceAll("-", "");
    const nomeCookie = cookieDaConfirmacaoEmail(id)!;
    const resposta = respostaConfirmacao(origin, `${CAMINHO_CONFIRMACAO_EMAIL}?id=${id}`);
    resposta.cookies.set(nomeCookie, JSON.stringify({ tokenHash, type, next: next.length <= 1024 ? next : "/inicio" }), {
      ...opcoesCookieConfirmacao(origin), maxAge: 30 * 60,
    });
    return resposta;
  }

  // NOMES, NUNCA VALORES. Um token de recuperação é credencial: quem lê o
  // log entra na conta. O que diagnostica é QUAIS parâmetros chegaram, e
  // isso não é segredo.
  console.info(
    "[auth/confirmar] parâmetros recebidos ::",
    JSON.stringify({
      chaves: [...searchParams.keys()],
      tem_token_hash: searchParams.has("token_hash"),
      tem_token: searchParams.has("token"),
      tem_code: searchParams.has("code"),
      type,
      prefixo_pkce: (tokenHash ?? code ?? "").startsWith("pkce_"),
    }),
  );

  const supabase = await createClient();

  // PKCE completo primeiro: quando vem `code`, é ele que vale, mesmo que
  // por algum motivo venha um `token` junto.
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // No PKCE o type pode nao vir na URL. O SDK devolve a origem guardada
      // com o verifier; recovery nunca deve cair no Início ou reivindicar compras.
      const recuperacao = type === "recovery" || ("redirectType" in data && data.redirectType === "recovery");
      if (data.user && !recuperacao) await vincularComprasAprovadas(data.user);
      return NextResponse.redirect(`${origin}${recuperacao ? "/redefinir" : next}`);
    }
    registrarErroAuth(error, "confirmacao", "/auth/confirmar");
    return recusar(origin);
  }

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      if (data.user && type !== "recovery") await vincularComprasAprovadas(data.user);
      return NextResponse.redirect(`${origin}${type === "recovery" ? "/redefinir" : next}`);
    }
    registrarErroAuth(error, "confirmacao", "/auth/confirmar");
    return recusar(origin);
  }

  // O caminho que não tenta. Antes era mudo, e o silêncio dele foi o bug.
  console.error(
    "[auth/confirmar] link sem parâmetro utilizável ::",
    `chaves=[${[...searchParams.keys()].join(", ")}] type=${type ?? "ausente"}`,
    "— nenhuma verificação foi tentada. Confira o template de e-mail no Supabase.",
  );
  return recusar(origin);
}

function recusar(origin: string) {
  // A tela de destino já explica o que fazer; o motivo real (expirado, já
  // usado, hash adulterado, ou link sem parâmetro) fica no log.
  const invalidUrl = new URL("/redefinir", origin);
  invalidUrl.searchParams.set("erro", "invalido");
  return NextResponse.redirect(invalidUrl);
}
