import type { ReactNode } from "react";
import { Marca } from "@/components/ui/Marca";
import { SITE_PUBLICO_ORIGEM } from "@/lib/site-publico";
import "@/app/entrada-editorial.css";

/** Identidade da entrada. As ações de autenticação continuam nas rotas. */
export function EntradaEditorial({ children, primeiroAcesso }: {
  children: ReactNode;
  primeiroAcesso?: { entrarHref: string; confirmacao: boolean };
}) {
  return (
    <div className={`entrada-editorial${primeiroAcesso ? " entrada-primeiro-acesso" : ""}${primeiroAcesso?.confirmacao ? " entrada-pos-cadastro" : ""}`}>
      <a className="entrada-pular" href="#formulario-acesso">{primeiroAcesso?.confirmacao ? "Ir para a confirmação" : "Ir para o formulário"}</a>
      <aside className="entrada-marca">
        <Marca editorial href={`${SITE_PUBLICO_ORIGEM}/`} />
        {primeiroAcesso ? !primeiroAcesso.confirmacao && <div className="entrada-manifesto entrada-guia-cadastro">
          <h2>Depois do <span>cadastro</span></h2>
          <ol>
            <li>Confirme seu endereço pelo link no e-mail.</li>
            <li>Entre com o mesmo e-mail e a senha que você criou.</li>
          </ol>
        </div> : <div className="entrada-manifesto">
          <h2>Seus anúncios.<br /><span>Clareza em cada etapa.</span></h2>
          <p>Acompanhe seus anúncios e veja o que precisa da sua atenção, em um só lugar.</p>
        </div>}
        {!primeiroAcesso && <div className="entrada-conhecer">
          <p>Ainda não é cliente?</p>
          <a href={`${SITE_PUBLICO_ORIGEM}/#plano`}>Conheça o plano V2G
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
          </a>
        </div>}
        {primeiroAcesso && !primeiroAcesso.confirmacao && <a className="entrada-login-mobile" href={primeiroAcesso.entrarHref}>Já tenho conta</a>}
      </aside>

      <div className="entrada-acesso">
        <nav className="entrada-retorno" aria-label="Navegação da entrada">
          <a href={`${SITE_PUBLICO_ORIGEM}/`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
            Voltar ao site
          </a>
          {primeiroAcesso ? !primeiroAcesso.confirmacao && <a href={primeiroAcesso.entrarHref}>Já tenho conta</a>
            : <a href={`${SITE_PUBLICO_ORIGEM}/#pre-cadastro`}>Falar com a equipe</a>}
        </nav>

        <section id="formulario-acesso" className="entrada-formulario" tabIndex={-1}>
          {children}
        </section>

        <nav className="entrada-legal" aria-label="Sobre a V2G">
          <a href={`${SITE_PUBLICO_ORIGEM}/termos`}>Termos de uso</a>
          <a href={`${SITE_PUBLICO_ORIGEM}/privacidade`}>Privacidade</a>
        </nav>
      </div>
    </div>
  );
}
