# Contexto do Dúú instalado e publicado somente na QA

Data: 18/11/2026. Central. Bloco autorizado: revisar, backup privado, conferir restauração, instalar/publicar QA e validar contexto, mantendo geração paga desligada.

## 0. Próxima decisão

Instalação deste bloco concluída. A primeira imagem continua pendente.

| Próxima ação | Responsável | Evidência necessária |
|---|---|---|
| Fechar briefing/documentos de bebidas, versão e autorização específica dos dois materiais para o provedor | Central prepara; Victor revisa | Pedido real e manifesto revisado, sem usar aprovação manual antiga como consentimento de IA |
| Estimar custo integral de entrada e saída, reserva e teto para uma tentativa | Central prepara; Victor autoriza o gasto | Estimativa e autorização específicas; US$ 1 é teto proposto, não cotação ou autorização |
| Preparar montagem executável com identidade legítima e limites, antes de habilitar | Central, em bloco próprio | Contratos, pedido, dono, materiais, validade/revogação e custo conferidos |
| Primeira imagem → revisão do gestor → retorno à Piligrin | Cauã na própria sessão, depois da autorização de geração | Arquivo original privado recuperável, custo real e decisão auditável |

Não há dependência de nova credencial para a instalação concluída. Não foi habilitada geração paga, worker ou escrita HTTP. Não se exige reenviar o logo ou a arte.

## 1. Destinos e alterações efetivas

| Parte | Destino QA verificado | Resultado |
|---|---|---|
| Banco | `v2g-webapp-qa`, ref `zskpijnqgkqwxksqmzmf` | Migração `20261118042148`, nome `qa_duu_owned_generation_context_off_20261118` |
| WebApp | Projeto `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, `v2g-webapp-qa` | Deployment `dpl_3KusUtpHisB2qGfLFFoHYXzS1Koc`, READY e alias `https://v2g-webapp-qa.vercel.app` confirmado |
| Gerador separado | Easypanel `ia/gerador-qa` | Pacote enviado pela Fonte/Upload, que iniciou a implantação automaticamente; serviço saudável versão `339d0a8e5097` |

`target=production` no deployment pertence somente ao projeto isolado **v2g-webapp-qa**. Não é o WebApp oficial. Nenhuma alteração em produção, backend de métricas, Meta, anúncios/verba, n8n, cobrança, envio, permissões ou credenciais. Sem commit, push ou merge.

O banco ganhou somente `creative_generation_owned_context_approvals`, seu índice, função e trigger de proteção. Tabela vazia, RLS ativo, sem políticas de cliente: anon/authenticated sem acesso; service_role somente SELECT. Função não executável pelos papéis de runtime. Pós-conferência de ACL/RLS/trigger/tabela vazia aprovada.

O conjunto revisado V3 permanece em `C:/Users/victo/v2g-deploy/backend-duu-contexto-qa` e `C:/Users/victo/v2g-deploy/webapp-criativos-qa`. Todos os 11 hashes do manifesto original continuam iguais. O backend original não recebeu transplante destes arquivos.

## 2. Backup privado e restauração conferida

Local privado, fora dos repositórios/publicações:

`C:/Users/victo/.codex/private-backups/v2g/2026-11-18-duu-contexto-qa`

- Dados: **16 tabelas, 59 registros**; schema, defaults, PK/FK/CHECK, índices, políticas, ACL, triggers e sete funções relacionadas capturados.
- `data-before-rows.json`: SHA-256 `9ce7e6b76ea1faed2a81629bc91f6d391f2a11bd7db97d37cf0c6b055e0b7f33`.
- Restauração local em PGlite: quatro fases, **64 comparações de contagem/conteúdo iguais**, quatro negativas de acesso anon/authenticated.
- Provas: recuperar dados, aplicar SQL exato, recusar reaplicação sem alteração parcial e retornar removendo somente a estrutura nova vazia.
- A reaplicação não é idempotente: recusa existência prévia atomicamente. Não reaplicar cegamente.
- Antes, depois da migração e ao concluir a publicação: **75 tabelas anteriores com mesmas contagens e hashes**. A tabela 76 é a nova e está vazia.

Limite: restauração do escopo de dados, não recuperação integral de infraestrutura. Auth contém somente cinco IDs de referência no ensaio; Meta contém somente dois IDs de referência. Senhas, sessões, confirmação de e-mail, credenciais Meta e objetos Storage não foram copiados/restaurados. Os dados das outras 59 tabelas são protegidos pela comparação remota, não pelo ensaio de restauração. PGlite não substitui prova integral de PostgreSQL17 remoto.

Históricos de tentativas incompletas de captura/restauração foram preservados. `restore-result.json` é o veredito final aprovado.

## 3. Pacote instalado e testes

Pasta de evidências sem dados privados:

`C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/geracao-duu-instalacao-qa-18-11`

| Arquivo | SHA-256 |
|---|---|
| `01-aplicar-qa.sql` | `0fd0dd03d406d12b59b925cb216aaf54108a5f4d3f2c20c05d91fd36d80e7723` |
| `02-posconferir-qa.sql` | `609299163d9f85149296bcba138fc8c6c9f9c1e8e51050bece577250fc442401` |
| `03-retorno-virgem-qa.sql` | `726056832ba01af20aabf90380709fb1d6a15e5ea0ef45ceb72b229cffcd373c` |
| `gerador-qa-contexto-duu-v3-off.tar.gz` | `0338347f3da6cdc2e139668fe5bc1fdc4ec777cdf6fe47bcbb52f2c669691290` |

O retorno foi testado localmente e não executado remotamente.

Serviço HTTP estrutural: 22 arquivos permitidos, sem `.env`, SDK/provider OpenAI, worker ou montagem de main. Inclui contratos e leitor V3, dependências internas e conferência nominal somente SELECT/Storage GET. Pillow 12.3.0 acrescentado para verificar formato/integridade sem editar imagens. SQL continua read-only, role service_role, verify-full e CA explícita. Credenciais existentes preservadas sem abrir o editor de Ambiente.

A conferência nominal executa na inicialização; o health informa o resultado dessa inicialização, não uma consulta atualizada a cada GET. Não se apresenta esse resultado como aprovação executável de geração.

Testes deste bloco: **23 casos e 18 subtestes**, incluindo dez testes estruturais anteriores adaptados para a nova preparação. Troca de cliente/logo/caminho/hash/MIME/revisor, bytes inválidos, método HTTP, ausência de autenticação, destino incorreto, startup e segredos tratados. Ruff e mypy dos dois módulos HTTP aprovados. Corrigida somente ordenação de imports após a primeira conferência. A primeira coleta pytest falhou por resolução da bancada; caminho explícito corrigido e suíte passou.

Provas anteriores do código revisado continuam válidas sem repetição: 102 testes Python da área, 25 WebApp, 13 integrados locais SQL/Python/TypeScript, tipos/build locais. São ensaios instrumentados com IDs/aprovações/custos sintéticos exclusivamente locais; não prova paga. Build da publicação WebApp também concluiu na Vercel, 52s.

WebApp publicado por API com 669 arquivos de produto/configuração, sem docs/scripts/backup/segredos. 336 fontes coincidiram por SHA-1 com a árvore publicada enumerada, que era parcial; não se presume comparação integral da publicação anterior. `next-env.d.ts` é diferença gerada localmente. Manifesto de todos os arquivos enviados salvo em `webapp-source-manifest.json`.

## 4. Contexto real do Dúú validado

Health `https://ia-gerador-qa.5hue9s.easypanel.host/saude`: HTTP200, versão `339d0a8e5097`, schema/bucket privados aprovados.

- Negócio nominal `9cb85308-02cc-4ce7-bacf-15be77f9ba5e`; vínculo ativo `piligrin-duu`, dono e legado compartilhado conferidos sem renomear a agência.
- Cadastro existente: Dúú Gomes, todo o estado do Rio de Janeiro, WhatsApp; cores `#2B1B3F`, `#E9B7F9`, `#BACC9E`; sem site.
- Logo canônico PNG lido do Storage QA e verificado: `36d205ec-8daf-4eb8-a5b0-0faa3a315c1d`, SHA-256 `7df54a27d262554ed72038048c9bb33b097e3ee803dbdfa5be4345684d3b994b`. Proveniência de upload/identidade conferida; não usou screenshot nem o JPEG local como substituto.
- Arte privada da revisão `0b22f424-f70b-457f-845e-c37bb50ddb5f`: JPEG, 484499 bytes, SHA-256 `0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c`. Bucket `creative-review` privado; caminho, negócio, revisor e estado de aprovação manual conferidos.
- Bytes não editados, reenviados nem enviados a provedor de IA.

Resultado explícito: fontes e contrato V3 instalados/verificados; **contexto aprovado para execução = false**. Zero aprovações V3, pedidos de geração, jobs e dispatch. Sem autorizar custo, sem criar registros fictícios para obter verde.

Travas publicadas: POST geração =405, POST worker =405; GET de geração sem token =401. Paid/worker/escrita HTTP =false. Opções de pedido e análise automática do WebApp continuam false; a opção nova de contexto próprio está ausente, portanto OFF. A revisão manual existente permanece ativa.

## 5. Sessão real e retorno à agência

Sessão já existente da Piligrin no Chrome, sem pedir senha e sem trocar papel. Após recarga da nova publicação:

1. Criativos da agência carregou uma peça do Dúú, prévia, responsável Cauã Carlos e aprovação manual existente.
2. Abriu o detalhe Dúú com nome agência/anunciante corretos, mesma imagem e acompanhamento.
3. Aprovação da peça continua separada de publicação; publicação permanece em conferência. Nada foi confirmado artificialmente.
4. Voltou aos criativos da agência com a peça preservada.

Print `piligrin-duu-criativos-qa.jpg`. Evidências de runtime em `saude-publicada.json` e `travas-http-publicadas.json`. Uma ação de navegação retornou timeout, mas a leitura seguinte confirmou a navegação efetiva; não houve clique repetido.

Limite: não houve nova imagem, nova revisão de Cauã nem prova de acesso de um segundo cliente. Isolamento estrutural/ACL e recusas de contexto foram testados; acesso de outra pessoa não foi forjado.

## 6. Plano e encerramento

Planilha existente atualizada somente em `Visão geral!C10:D10,F10:G10` e `Novembro — execução!I12:L12`, preservando notas anteriores, formatos, tabela e estado `Em andamento`. Oito alterações relidas e conferidas. A geração completa não foi marcada concluída.

Este bloco termina antes de nova montagem executável, geração paga, publicação de anúncios e produção.
