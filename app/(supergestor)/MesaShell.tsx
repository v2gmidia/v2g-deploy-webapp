import { Suspense, type ReactNode } from "react";
import { Marca } from "@/components/ui/Marca";
import { IconeBoards } from "@/components/ui/IconeBoards";
import { PreferenciaDeTema } from "@/components/ui/PreferenciaDeTema";
import { FeedbackDeNavegacao } from "./FeedbackDeNavegacao";
import styles from "./Mesa.module.css";

export function MesaShell({ children, nome, acaoSair, previa = false, temAgenda = false, testeBoards }: {
  children: ReactNode;
  nome: string;
  acaoSair?: () => Promise<void>;
  previa?: boolean;
  temAgenda?: boolean;
  testeBoards?: string;
}) {
  const inicio = previa ? "/exemplo/mesa-gestor" : "/supergestor";
  const boardsAtivo = previa && testeBoards !== undefined;
  const boards = `/exemplo/chamados-trafego?visao=gestor${boardsAtivo ? `&teste=${encodeURIComponent(testeBoards)}` : ""}`;
  return <div className={`app-shell v2g-editorial ${styles.shell}`}>
    <aside className={styles.lateral} aria-label="Navegação da mesa do gestor">
      <div className={styles.marca}><Marca href={inicio} editorial /></div>
      <div className={styles.identidade}>
        <strong>Mesa do gestor</strong>
        <span>{previa ? "Prévia local" : "Operação interna"}</span>
      </div>
      <nav className={styles.navegacao} aria-label="Mesa do gestor">
        <a href={inicio} aria-current={temAgenda || boardsAtivo ? undefined : "page"}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3" y="6.5" width="14" height="10" rx="2" />
            <path d="M7 6.5V4.8c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3v1.7M3 10.5h14" />
          </svg>
          <span>Carteira de negócios</span>
        </a>
        {temAgenda && <a href="/supergestor/reunioes">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3.5" y="5" width="13" height="12" rx="2" />
            <path d="M7 3v4m6-4v4M4 9h12" />
          </svg>
          <span>Reuniões de acesso</span>
        </a>}
        {previa && <a href={boards} aria-current={boardsAtivo ? "page" : undefined}><IconeBoards /><span>Boards</span></a>}
      </nav>
      <div className={styles.rodape}>
        <span>{nome}</span>
        {!previa && <a href="/inicio">Ir para o aplicativo</a>}
        {acaoSair && <form action={acaoSair}><button type="submit">Sair</button></form>}
      </div>
    </aside>
    <div className={styles.corpo}>
      <header className={styles.topo}>
        <div>
          <strong>Mesa do gestor</strong>
          <span>Contas, resultados e decisões em um só lugar</span>
        </div>
        <PreferenciaDeTema />
      </header>
      <main id="conteudo" className={styles.conteudo}><Suspense fallback={null}><FeedbackDeNavegacao /></Suspense>{children}</main>
    </div>
  </div>;
}
