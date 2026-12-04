import { Suspense, type ReactNode } from "react";
import { Marca } from "@/components/ui/Marca";
import { PreferenciaDeTema } from "@/components/ui/PreferenciaDeTema";
import { FeedbackDeNavegacao } from "./FeedbackDeNavegacao";
import styles from "./Mesa.module.css";

export function MesaShell({ children, nome, acaoSair, previa = false, temAgenda = false, navegacaoDaPrevia }: {
  children: ReactNode;
  nome: string;
  acaoSair?: () => Promise<void>;
  previa?: boolean;
  temAgenda?: boolean;
  navegacaoDaPrevia?: ReactNode;
}) {
  const inicio = previa ? "/exemplo/mesa-gestor" : "/supergestor";
  return <div className={`app-shell v2g-editorial ${styles.shell}`}>
    <aside className={styles.lateral} aria-label="Navegação da mesa do gestor">
      <div className={styles.marca}><Marca href={inicio} editorial /></div>
      <div className={styles.identidade}>
        <strong>Mesa do gestor</strong>
        <span>{previa ? "Prévia local" : "Operação interna"}</span>
      </div>
      <nav className={styles.navegacao} aria-label="Mesa do gestor">
        <a href={inicio} aria-current={temAgenda || (previa && navegacaoDaPrevia) ? undefined : "page"}>Carteira de negócios</a>
        {temAgenda && <a href="/supergestor/reunioes">Reuniões de acesso</a>}
        {previa && navegacaoDaPrevia}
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
