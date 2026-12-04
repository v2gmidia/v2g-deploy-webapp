# Operação comercial publicada e conferida pelo operador na QA — 20/11/2026

## Resultado

Cumprida a autorização de Victor para revisar/publicar somente QA e conferir Pedidos pela conta do operador, com cobranças e envios desligados. Bloco de publicação encerrado. Não abre vendas e não comprova compra, renovação, cancelamento, estorno ou recebimento de e-mail reais.

- QA: projeto `v2g-webapp-qa`, ID `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, equipe `team_sEnWVgpk9PlXLZwMQmd4sv3O`.
- Deployment `dpl_3BuvtsGuNbKykMnhVwW1F4cCJA5k`, READY; aliases `v2g-webapp-qa.vercel.app` e `v2g-webapp-qa-v2-g.vercel.app` confirmados.
- O target técnico `production` pertence somente ao projeto isolado de QA. Projeto oficial `v2g-deploy-webapp` permaneceu em `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`, com os mesmos domínios incluindo `app.v2gmidia.com.br`.
- Sem banco/Storage/Auth de escrita, migração, configuração de provedor, cobrança, envio, anúncio, verba, backend, LP ou produção. Publicação por pacote/API autenticada, sem Git de escrita.

## Revisão e preservação

Pacote anterior: [n26-operacao-comercial-testada-local-qa-20-11.md](./n26-operacao-comercial-testada-local-qa-20-11.md). Candidata `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`.

1. Conferida a QA ainda na base `dpl_2Kw2m9wr4ciYHj4xMbaCTyU9mhGs` antes de criar o deploy.
2. Novamente conferidas as 679 fontes da composição aprovada; exatamente 2 alterações de produto, iguais aos hashes da revisão. Nenhum arquivo técnico/documento/fixture/.env/dependência local incluído por conveniência.
3. Upload só das 2 fontes modificadas; demais objetos reaproveitados por hash. Composição total de 679 arquivos. `scripts/preparar-publicacao-operacao.py` produziu `manifesto-publicacao.json` com escopo fechado e recusa de arquivos inesperados.
4. Árvore remota retornou 522 arquivos de 679, todos com hash igual ao manifesto. As 2 fontes modificadas estão entre os 522. O conector omitiu 157; não é comprovação remota integral dos 679.

Fontes publicadas:

| Arquivo | SHA-1 publicado |
|---|---|
| `lib/contratacao/entrega-contexto-v1.ts` | `a9273e661df20da151461e01c873982c592d553d` |
| `lib/contratacao/processar-entrega-contexto-v1.ts` | `417b665930898284db0b0c2e92580f1526bf51b7` |

Escopo preservado: destinatários independentes, guardas finais, releitura do pedido na renovação e tratamento de exceção por fila. Reserva/idempotência/conferência de resposta incerta já existentes preservadas. Preço, calendário, políticas de acesso/estorno, banco e UI não mudaram.

Os 71 testes dirigidos e o build local aprovados no bloco anterior correspondem às fontes publicadas. Não foram repetidos sem alteração. O build remoto Turbopack/TypeScript terminou READY; não houve necessidade de correção ou novo deploy. Não declarar teste real de envio/cobrança a partir da compilação.

## Prova autenticada

Sessão persistente legítima do navegador interno. `/conta` mostrou **Victor Cabral — Operador QA**, e-mail `victorcabralnascimentosilva@gmail.com`; nenhum login, papel, autorização ou usuário foi criado/alterado para o teste.

Depois de READY, aberto `/pedidos` pelo alias QA:

- Título/cabeçalho preservados, sem transbordamento observado na largura disponível.
- Seção **Contratações pela plataforma** identifica consulta de pagamentos, recorrência e mensagens.
- Clique **Atualizar consulta** abriu `/pedidos?comercial=1#pedidos-comerciais`; permaneceu **Nenhuma contratação nesta página**, sem erro visível.
- **Pedidos recentes** permaneceu **Nenhum pedido assistido registrado**.
- Formulário assistido não preenchido nem submetido. Nenhuma fixture foi criada para produzir cartão ou estado fictício.

Captura: `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11/docs/qa/operacao-comercial-20-11/pedidos-operador-publicado-qa.png`. Aba deixada aberta para Victor.

Limite da prova: sessão real, acesso e consulta vazia após publicação. Não demonstra visualmente um pedido com renovação/estorno nem transporte de e-mail ativo; esses cenários estão nos ensaios locais. Não se trata de uma nova prova humana de isolamento por outro cliente neste turno; a cobertura automatizada anterior foi preservada.

## Controles mantidos

Antes e depois, os 7 controles abaixo foram lidos `false` no projeto isolado QA; a lista de metadados de todas as variáveis permaneceu igual (IDs, nomes, tipos, targets, datas). Nenhum valor secreto lido, copiado ou alterado.

- `V2G_COMMERCIAL_RECURRING_V1_ENABLED`
- `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`
- `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED`
- `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`
- `V2G_PAYMENT_EMAIL_ENABLED`
- `V2G_CHECKOUT_ENABLED`
- `V2G_CHECKOUT_API_ENABLED`

Evidência estruturada sem credenciais: `docs/qa/operacao-comercial-20-11/publicacao-verificada.json` na candidata. Backup/restauração novos de banco não se aplicam: nenhuma escrita de dados ou migração foi executada. Retorno de código disponível no deployment QA anterior, não acionado.

## Plano e próxima ação

Planilha existente atualizada em 7 células: `Visão geral!A2:A3,C6,F6`, `Próximos passos!H11`, `Novembro — execução!K2:L2`. Valores anteriores anexados às notas e as notas antigas preservadas. Sem alterar estados nativos, fórmulas, tabelas ou formatação. Células relidas e três abas conferidas no navegador; linhas visíveis legíveis. Comercial permanece em andamento.

Próximo bloco proposto: condições/contrato/fiscal mínimos e rotina do gestor, com App Review em paralelo. Decisões comerciais e eventuais ações financeiras reais ficam com Victor, até delegação nominal. Primeira contratação válida, recebimento dos dois e-mails e acesso do novo comprador continuam provas separadas para o momento combinado. Matheus fará cadastro próprio; não criar identidade assistida nem pedir novamente seu e-mail já confirmado. Não retomar geração de imagens por consequência deste fechamento.
