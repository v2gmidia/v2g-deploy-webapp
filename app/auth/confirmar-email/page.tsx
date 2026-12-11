import type { Metadata } from "next";
import { cookies } from "next/headers";
import { EntradaEditorial } from "@/components/ui/EntradaEditorial";
import { cookieDaConfirmacaoEmail } from "@/lib/auth-confirmacao-email";

export const metadata: Metadata = {
  title: "Confirmar seu e-mail — V2G",
  referrer: "same-origin",
  robots: { index: false, follow: false },
};

export default async function ConfirmarEmailPage({ searchParams }: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { id } = await searchParams;
  const cookie = cookieDaConfirmacaoEmail(id);
  const disponivel = cookie !== null && (await cookies()).has(cookie);
  const login = "/entrar?modo=login&adicionar=1";

  return <EntradaEditorial primeiroAcesso={{ entrarHref: login, confirmacao: true }}>
    <div className="entrada-confirmacao">
      <span className="entrada-confirmacao-icone" aria-hidden="true">
        <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
      </span>
      {disponivel ? <>
        <h1>Confirme seu e-mail</h1>
        <p>Confirme o endereço usado no cadastro para ativar seu acesso à V2G.</p>
        <form action="/auth/confirmar" method="post">
          <input type="hidden" name="id" value={id} />
          <button className="cta" type="submit">Confirmar meu e-mail</button>
        </form>
      </> : <>
        <h1>Confira o link de confirmação</h1>
        <p>Abra novamente o link no e-mail. Se você já confirmou seu endereço, entre com o e-mail e a senha do cadastro.</p>
        <a className="cta" href={login}>Ir para o login</a>
        <a className="entrada-voltar" href="/entrar?modo=cadastro&adicionar=1">Voltar ao Primeiro acesso</a>
      </>}
    </div>
  </EntradaEditorial>;
}
