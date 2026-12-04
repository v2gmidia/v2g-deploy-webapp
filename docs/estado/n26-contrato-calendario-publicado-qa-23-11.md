# Contrato e calendário instalados e publicados somente na QA — 23/11/2026

## Resultado e autorização

Victor autorizou revisar, capturar backup privado, conferir restauração, aplicar e publicar contrato/calendário somente na QA, enquanto o advogado revisa. Bloco técnico concluído nesse recorte, com limites de prova abaixo. Produção, cobranças, envios, anúncios e contas reais preservados.

Alvos conferidos antes das alterações:

- Supabase `v2g-webapp-qa`, referência `zskpijnqgkqwxksqmzmf`.
- Vercel `v2g-webapp-qa`, projeto `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, equipe `team_sEnWVgpk9PlXLZwMQmd4sv3O`. O alvo técnico `production` pertence a esse projeto isolado de QA.
- Publicação `dpl_Fz3TCnt6NjNuyhStAko1Wp6uiSAQ`, **READY**, confirmada no projeto e nos aliases `https://v2g-webapp-qa.vercel.app` e `https://v2g-webapp-qa-v2-g.vercel.app`.
- Base anterior: `dpl_3BuvtsGuNbKykMnhVwW1F4cCJA5k`. Composição de 686 fontes; 14 fontes de produto novas/alteradas. Sem commit, push ou merge; publicação por arquivos revisados.

## Revisão, backup e aplicação

O servidor QA não possui SELECT em `auth.users`, nem permissões por coluna suficientes para a consulta originalmente proposta. Antes de aplicar, a revisão corrigiu o SQL: função privada estreita devolve somente booleano sobre operador confirmado, executável apenas pelo servidor. Nenhum acesso direto adicional à tabela Auth foi concedido; anônimo e comprador não executam a função.

Backup privado: `C:/Users/victo/.codex/private-backups/v2g/2026-11-23-contrato-calendario-qa`. ACL restrita ao titular da máquina, SYSTEM e Administrators. Contém catálogo estrutural de 76 tabelas públicas e seus objetos, dados exatos de 24 tabelas relacionadas (132 linhas) e impressões de integridade das 76 tabelas. Não é cópia integral do projeto Supabase: dados Auth, arquivos Storage e segredos de provedores não foram copiados.

Restauração local em PostgreSQL descartável/PGlite aprovada antes da aplicação: 24 tabelas de dados restauradas, aplicação do SQL efetivo, validações de ACL/RLS, preservação e retorno estrutural vazio. Dependências Auth/Meta foram representadas somente por chaves de referência; não houve restauração remota nem teste de recuperação de credenciais/Storage. Resultado privado `restore-result.json`, aprovado em `2026-11-23T13:38:24.643Z`.

Migração aplicada uma única vez: `20261123133856_contrato_calendario_assistido_qa`. Adicionou as tabelas `commercial_contract_enrollments_qa`, `commercial_contract_versions_qa`, `commercial_contract_reservations_qa`, funções, índices e travas. Estrutura nova vazia, sem backfill ou contrato atribuído a pedido antigo. A aplicação verificou os dados das 76 tabelas antes/depois dentro da transação, e a leitura posterior confirmou os mesmos hashes/contagens.

Hash SHA-256 do SQL efetivamente aplicado: `cd9d930bfe20b469de0b692cbfe85a4be417ad3120a56192d6b4669263f6fe4d`. O hash de arquivo usa os bytes CRLF preservados no backup; não confundir com hash de texto normalizado LF.

## Validação e isolamento

- **64/64 testes locais**, tipos e compilação local aprovados. Compilação publicada também concluída (READY). Ensaios com provedor substituído e rede bloqueada: nenhuma chamada financeira real.
- Cobertura: calendário futuro/aniversário, datas inválidas, documento em revisão, poderes/assinaturas ausentes, troca de perfil/unidades/preço/snapshot/versão, PDF reutilizado, concorrência/reserva atômica, repetição, desligamento de flag sem contornar trava, acesso de outro comprador, legado e retorno vazio.
- RLS nas três tabelas novas, sem leitura direta para `anon`/`authenticated`. Funções públicas restritas ao servidor e helper privado inacessível a esses dois papéis. `service_role` continua sem SELECT direto em `auth.users`.
- Conselheiro de segurança aponta INFO de RLS sem política nas três tabelas novas: fechamento intencional para cliente, com acesso exclusivamente pelo servidor. [Descrição oficial](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy). Alertas antigos de outras funções/Auth não foram tratados neste bloco; não é auditoria geral do projeto.
- Sessão legítima existente de operador abriu `/pedidos` após a publicação; nenhum formulário enviado. As duas rotas novas recusaram pedido inválido com 404 e títulos próprios, sem dados de contrato.
- Consulta agregada QA: 23 pedidos existentes, **zero pedidos de agência elegíveis e ainda não iniciados** para o caminho novo. As três tabelas novas continuam com zero registros. A tela do operador mostra nenhuma contratação nominal nessa consulta.

**Limite:** não foi comprovado no navegador o percurso positivo operador → documento real → titular. Não há pedido elegível nem instrumento final liberado para isso. Não foram fabricados modelo aprovado, assinatura, comprador, sessão, matrícula ou reserva para obter essa prova. O percurso completo e a negação de outro comprador foram exercitados localmente; a publicação remota comprova instalação, controles, sessão do operador e recusas observadas.

## Controles e reversão

Única configuração alterada: `V2G_COMMERCIAL_CONTRACT_CALENDAR_QA_ENABLED=true`, somente no projeto QA. Permanecem `false`: `V2G_COMMERCIAL_RECURRING_V1_ENABLED`, `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`, `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED`, `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`, `V2G_PAYMENT_EMAIL_ENABLED`, `V2G_CHECKOUT_ENABLED`, `V2G_CHECKOUT_API_ENABLED`.

Reversão preparada, não executada: recolocar o WebApp anterior da QA e desligar a flag documental. `retorno-vazio.sql` só remove a estrutura se as três tabelas nunca foram usadas; depois de uso real, preservar histórico e preparar reversão específica. Desligar flag não remove a trava documental de pedido já matriculado.

## Evidências e próxima ação

Candidata preservada em `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`:

- `docs/qa/contrato-calendario-integrado-21-11/`: SQL/retorno, revisão histórica anotada, logs e estados de testes/tipos/build.
- `docs/qa/contrato-calendario-publicado-23-11/manifesto-publicacao.json`: composição e hashes das fontes.
- `docs/qa/contrato-calendario-publicado-23-11/resultado.json`: alvos, publicação, controles e limites.
- `docs/qa/contrato-calendario-publicado-23-11/validacao-navegador.json` e `pedidos-operador-qa.jpg`: sessão real e respostas observadas.
- Backup privado: `applied-qa.json`, `verified-after.json`, `restore-result.json` e SQL exato. Sem dados privados exportados ao repositório.

| Próxima ação | Responsável | Prova necessária |
|---|---|---|
| Devolver ajustes/liberação do instrumento | Advogado + Victor | Versão final e fonte real da liberação; minuta não conta como aprovada |
| Completar interpretação fiscal | Contabilizei + Victor | Resposta humana pertinente, antes de emissão; nenhuma regra nova automatizada |
| Conferir caminho positivo com comprador legítimo na QA | Central + titular/operador | Pedido mensal de agência elegível, modelo e documento reais, sessão própria do titular; cobranças/envios continuam OFF |
| Avaliar ativação controlada em novo bloco | Victor | Decisão explícita após revisão e prova; esta publicação não abre vendas |

Encerrado o bloco autorizado. Sem consultas em loop nem progressão automática para pagamento ou produção.
