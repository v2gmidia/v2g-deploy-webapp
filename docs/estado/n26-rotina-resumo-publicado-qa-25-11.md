# Rotina e resumo mensal — publicação QA, 25/11/2026

## Escopo autorizado

Victor autorizou revisar/publicar o pacote atual na QA, conferir pela conta do operador e manter cobranças/envios OFF, sem produção/anúncios. Na mesma direção, pediu chat próprio para automações Meta e Google e definiu Cauã 100% no App Review.

## Publicação concluída

- Ambiente: **https://v2g-webapp-qa.vercel.app**, projeto `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, equipe `team_sEnWVgpk9PlXLZwMQmd4sv3O`.
- Novo deployment **`dpl_F4T6VGbfcYLYSJSBb2osbu3jsqMi`**, estado **READY**, alias QA confirmado. Base anterior `dpl_5uueD43HupvVzvjkCgT8hTXorC64`.
- Pacote de **700 arquivos**: base de 695, duas substituições e cinco fontes novas. Apenas sete arquivos de produto enviados. Bancada fictícia e scripts de teste locais não foram incluídos.
- Nova configuração: `V2G_MANAGER_ROUTINE_QA_ENABLED=true`, somente no projeto QA. O rótulo técnico `production` da Vercel é o destino estável desse projeto isolado, não o projeto oficial do produto.
- Variáveis públicas de site e banco conferidas por leitura individual: domínio QA e Supabase `zskpijnqgkqwxksqmzmf`. Segredos não foram abertos. Nenhuma outra configuração plain mudou na comparação antes/depois.
- Os 16 testes passaram novamente na revisão. Build/tipagem do pacote já tinham passado no bloco de preparação; build remoto terminou READY. Sem commit/push/merge.

## Evidência de fonte publicada e limite da ferramenta

Os dois módulos de domínio aparecem na árvore com UID igual ao SHA-1 enviado. Os outros cinco arquivos foram localizados pelo digest no deployment e os conteúdos retornados conferem com o pacote; quatro respostas estão truncadas, portanto não foram descritas como comparação integral de bytes. A árvore de arquivos também é parcial (511 de 884 entradas reportadas pela ferramenta, incluindo a apresentação de fontes em `src/`); ausência nela não foi tratada como arquivo perdido. Manifesto exato da requisição em `docs/qa/rotina-resumo-gestor-25-11/publicacao-request.json`; provas sanitizadas em `publicacao-provas.json`.

## Conferência pela sessão real do operador

Navegador interno já possuía sessão legítima de **victorcabralnascimentosilva@gmail.com**, identificado na tela Conta como “Victor Cabral — Operador QA”. Não houve login forjado, troca de papel ou leitura de token/cookie. O Chrome estava em outro cadastro de teste com acesso pendente; essa sessão foi preservada.

Na QA publicada:

1. `/supergestor?filtro=minhas` abriu a Mesa e a nova seção **Rotina do gestor**. O roteiro expandiu com os cinco passos e links para as filas existentes.
2. Filtro das próprias contas retornou **0 de 19** negócios. A carteira completa filtrada por Dúú retornou exatamente o negócio `9cb85308-02cc-4ce7-bacf-15be77f9ba5e`, operado pela Piligrin, com “Gestor responsável: outro operador”.
3. A tarefa de revisão existente continuou atribuída a **Cauã Carlos**. Não foi alterada nem concluída. A tela legada de tarefas ainda usa o nome “Piligrin” para esse ID; não confundir esse rótulo com uma segunda conta nem reescrever cadastro por consequência.
4. Abrir o mesmo ID em `metricas=` com 01–24/11 exibiu **“Não foi possível autorizar a leitura desta conta nesta carteira. Nenhum número foi consultado.”**. O resumo não apareceu e nenhum valor foi fabricado. Isso comprova o caminho negativo de atribuição, não a leitura autorizada de Dúú nesta sessão.

**Pendente:** caminho positivo do resumo mensal com dados reais pela conta do operador. Foi pedida a Victor autorização específica para um ensaio de atribuição temporária somente na QA ao operador autenticado, com restauração do vínculo original e sem alterar tarefas/papéis. Não executar sem resposta. Alternativa é manter a atribuição e conferir depois por uma sessão legítima do responsável, sem interromper Cauã agora.

## Cobranças e envios

Na leitura final de configurações da QA permaneceram `false`: `V2G_CHECKOUT_ENABLED`, `V2G_CHECKOUT_API_ENABLED`, `V2G_PAYMENT_EMAIL_ENABLED`, `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`, `V2G_COMMERCIAL_RECURRING_V1_ENABLED`, `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`, `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED` e `V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_QA_ENABLED`.

Preparação interna já existente de filas não foi confundida com envio. Nenhuma cobrança, e-mail, mensagem de WhatsApp, anúncio, verba, migration ou banco foi alterado neste bloco. Nenhuma configuração ou deploy de produção foi executado.

## Novo chat e próxima frente

Criado o chat **Supergestor — automações Meta e Google**, projeto WebApp, thread `01a21394-a248-7343-85e8-1b25dcfb71ef`, host local. Handoff completo em `docs/handoffs/supergestor-automacoes-meta-google-25-11.md`. A criação disparou a primeira auditoria e o retorno foi conferido: mapeamento concluído; implementação do contrato/calendário/modelo proposta para pasta local própria, sem alterar a candidata publicada pela Central.

O mapeamento encontrou a leitura Google local baseada em histórico interno, sem prova de coleta externa. Fleetlink permanece referência de formato. Não há novo gerador agendado, comparação semanal, integração Google real ou alerta de saldo publicado por esta entrega.

Victor decide destinatários/regras de entrega. Nossa frente constrói/testa. Cauã permanece dedicado ao App Review; não foi enviada nova solicitação a ele por consequência deste bloco.

## Próximo ato

Concluir o ensaio positivo do resumo somente após a decisão sobre a atribuição QA; manter a diferença entre publicação, leitura autorizada, cópia de rascunho e entrega à agência. O pacote manual não salva histórico nem envia. Relatórios semanais/mensais automáticos e Google seguem no chat dedicado, com seu próprio aceite.
