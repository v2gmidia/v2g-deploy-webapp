import "server-only";
import { notFound } from "next/navigation";
import { MesaShell } from "@/app/(supergestor)/MesaShell";
import { lerClientesComRelatorios } from "./dados-relatorios";
import { RascunhoCopiavel } from "./RascunhoCopiavel";
import styles from "./relatorios.module.css";

function dataCivil(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export async function PreviaCliente({ contaId }: { contaId: string }) {
  const cliente = (await lerClientesComRelatorios()).find(conta => conta.id === contaId);
  if (!cliente) notFound();
  return <MesaShell nome="Demonstração" previa>
    <div className={styles.pagina}>
      <header>
        <a className={styles.voltar} href="/exemplo/mesa-gestor">← Voltar à carteira</a>
        <h1>{cliente.nome}</h1>
        <p>{cliente.pendencia ? `${cliente.pendencia.agencia} · ` : ""}Google Ads</p>
      </header>
      <section className={styles.secao} aria-labelledby="relatorios-cliente">
        <div>
          <h2 id="relatorios-cliente">Relatórios</h2>
          {cliente.pendencia ? <p>Vínculo pendente. Os relatórios ficam disponíveis após a confirmação da conta e da atribuição.</p>
            : cliente.rascunhos.length ? <p>Copie o relatório para colar na conversa do cliente. Dados fictícios nesta prévia.</p>
              : <p>A conta está vinculada. Ainda não há relatórios disponíveis.</p>}
        </div>
        {cliente.rascunhos.length > 0 && <>
          <ul className={styles.rascunhos}>
            {cliente.rascunhos.map(r => <li key={r.chave}>
              <RascunhoCopiavel
                titulo={r.cadencia === "semanal" ? "Semanal" : "Mensal"}
                periodo={`${dataCivil(r.periodo.desde)} a ${dataCivil(r.periodo.ate)}`}
                texto={r.texto}
              />
            </li>)}
          </ul>
          <details className={styles.teste}>
            <summary>Testar colagem</summary>
            <label htmlFor="teste-colagem">Cole o relatório aqui para conferir o texto e as quebras de linha.</label>
            <textarea id="teste-colagem" rows={10} spellCheck={false} autoComplete="off" />
          </details>
        </>}
      </section>
    </div>
  </MesaShell>;
}
