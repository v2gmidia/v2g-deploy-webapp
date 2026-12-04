# Rotina do gestor e resumo mensal — candidata QA, 25/11/2026

## Resultado deste bloco

Código e prévia preparados **localmente sobre a versão da QA**, sem publicar. Candidata isolada: `C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11`.

Prévia no Chrome: http://127.0.0.1:3056/exemplo-rotina-resumo . Ela usa somente dados fictícios identificados na tela e os mesmos componentes do pacote. Não é sessão de Cauã, consulta Meta ou prova de entrega de relatório.

## O que já existia e foi reaproveitado

| Recurso | Fonte no pacote base | Limite |
| --- | --- | --- |
| Carteira e próximas ações | `app/(protected)/gestor/page.tsx` e `lib/gestor/proximas-acoes.ts` | Operador interno não é conta de agência. Contagens são operacionais, não métricas Meta. |
| Tarefas com responsável, prazo e conclusão | `app/(protected)/gestor/tarefas/actions.ts` | A tarefa e o negócio precisam estar atribuídos ao operador para a conclusão. Não alterar essa regra. |
| Revisão de peças | `app/(protected)/gestor/criativos/` | Aprovação e confirmação de publicação são atos distintos. |
| Leitura autorizada da conta | `lib/backend/anuncios-do-negocio.ts` | Papel e atribuição exata `manager_accounts` antes da consulta; conta vinculada e período conferidos. |
| Agregação de resultados | `lib/inicio/resumo-meta.ts` | Somente campanhas; não somar campanhas, conjuntos e anúncios novamente. |

## O que muda

1. **Rotina recolhível na carteira:** começar pelas próprias contas, resolver bloqueios, conferir números, registrar próxima ação e preparar fechamento mensal. Links para as filas existentes; nenhum checklist de conclusão fictício.
2. **Preparar resumo mensal na leitura da conta:** reaproveita o resultado já buscado, sem nova consulta ou geração por IA. Contém investimento, impressões, cliques, conversas, conta, período, fonte e coleta.
3. **Revisão humana:** gestor informa destinatário, análise, próxima ação, responsável e prazo. Botão de copiar exige todos os campos e conferência explícita. Qualquer edição retira a conferência.
4. **Cobertura honesta:** mês em andamento é prévia. Consulta precisa começar no dia 1 e permanecer no mesmo mês. Dias sem cobertura completa e métricas desconhecidas não viram zero; conversas não equivalem a pessoas únicas ou vendas. Não inclui Google Ads, receita ou vendas.
5. **Rascunho temporário:** não salva no histórico, não cria tarefa e não envia para a agência. Trocar negócio, conta, período ou coleta recria o rascunho; a tela avisa para copiar antes de sair. A persistência e a prova da entrega permanecem lacunas separadas, não concluídas por esta interface.

## Proteção de ambiente

Porta do servidor exige simultaneamente o projeto, domínio público e banco específicos da QA, as flags existentes de trabalho/leitura e a nova opção **`V2G_MANAGER_ROUTINE_QA_ENABLED=true`**. Sem isso o recurso fica oculto. Não usa `Host`, URL do navegador ou parâmetro do usuário como autorização.

Valores públicos esperados após eventual aprovação de publicação:

- `VERCEL_PROJECT_ID=prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`
- `VERCEL_PROJECT_PRODUCTION_URL=v2g-webapp-qa.vercel.app`
- `NEXT_PUBLIC_SITE_URL=https://v2g-webapp-qa.vercel.app`
- `NEXT_PUBLIC_SUPABASE_URL=https://zskpijnqgkqwxksqmzmf.supabase.co`
- `V2G_MANAGER_WORK_ENABLED=true`, `V2G_MANAGER_METRICS_READ_ENABLED=true` e a opção acima.

Nenhuma variável foi salva remotamente. Nenhum segredo foi lido ou copiado para a candidata. Não há migration, tabela, papel, credencial, integração ou job novo. Não houve alteração em cobrança, envio, geração paga, anúncios ou produção.

## Provas deste bloco

- QA vigente consultada na Vercel: **`dpl_5uueD43HupvVzvjkCgT8hTXorC64`**, projeto `v2g-webapp-qa`, estado `READY`. Os **695 arquivos** foram copiados apenas após igualdade de SHA-1 com o manifesto da publicação. Alterações de outras pastas preservadas.
- **16 testes passaram:** trava de ambiente, escopos de negócio/conta/datas, não duplicar níveis, mês parcial/bissexto, ausência/zero, lacunas, origem, revisão e falha de acesso sem rascunho.
- `pnpm typecheck`: passou.
- Build completo passou com `pnpm exec next build --webpack`. O comando padrão Turbopack falhou pela junction de dependências fora da raiz; não foi falha de código. Não há mudança de configuração de build no pacote.
- `next start` local: prévia **404** e `/supergestor` sem sessão redireciona para `/entrar`. Usou somente parâmetros fictícios locais, sem credenciais remotas.
- Inspeção no Chrome desktop e largura **390 px**: formulário e prévia legíveis, campos de texto em 16 px e sem transbordamento horizontal. Cópia apresentou sucesso; editar análise desmarcou a conferência e bloqueou novamente o botão. Ajuste temporário de viewport restaurado.
- Detector de interface: nenhum apontamento nos três arquivos novos de apresentação.

## O que falta para fechar operacionalmente

| Próximo ato | Responsável | Prova de conclusão |
| --- | --- | --- |
| Revisar este pacote e a prévia | Victor | Aceite do recorte e autorização para publicar só QA. |
| Publicar a candidata e habilitar a opção só na QA | Central, após autorização | Deployment correto, porta conferida, sem mudança financeira. Não foi feito neste bloco. |
| Conferir usando sessão e atribuição próprias | Cauã / Central | Conta atribuída, tarefa real, leitura de conta/período conferida; agência não recebe papel de operador. Não transferir responsabilidades só para passar teste. |
| Preparar um resumo do Dúú com números reais | Cauã | Mesma conta/período de Anúncios, análise e próxima ação reais. Novembro ainda aberto: usar prévia até o fechamento. |
| Definir canal e prazo da entrega mensal | Victor / agência / Cauã | Registrar o combinado na contratação aplicável. Não impor reunião mensal ou prazo ainda não acordado. |
| Entrega real e rastreabilidade | Cauã / agência | Guardar versão, destinatário, data e origem da entrega. Cópia interna não equivale a envio nem aceite. Persistência nativa de relatórios ainda não implementada. |

O pacote prepara a operação sem declarar que Cauã já usou esta versão ou que o resumo já chegou à Piligrin. Nenhuma mensagem foi enviada por este bloco. App Review segue com Cauã, sem reabrir sua frente.
