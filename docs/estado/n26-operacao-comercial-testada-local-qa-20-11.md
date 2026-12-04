# Operação comercial testada localmente para QA — 20/11/2026

## Resultado e limite

Pacote de correção preparado em `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`. Falhas, renovação, cancelamento/estorno e conciliação revisados; 71 testes dirigidos e compilação aprovados. Não publicado, sem migração, configuração financeira, cobrança, envio, alteração remota de acesso ou produção. Não equivale ao encerramento do comercial ou à primeira contratação real.

Autorização: corrigir/testar o que for possível somente QA com cobranças e envios desligados. Este bloco não executa cancelamento/estorno real nem abre vendas.

## Base preservada

- QA publicada: `v2g-webapp-qa`, projeto `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, deployment `dpl_2Kw2m9wr4ciYHj4xMbaCTyU9mhGs`, READY na leitura do bloco.
- Candidata copiada da composição anterior `webapp-modelo-html-publicacao-qa-20-11`; 679 fontes conferidas por hash contra o manifesto publicado antes da cópia e novamente no empacotamento.
- Exatamente 2 fontes de produto diferem da base. Sem mudança SQL, backend, LP, preço, período, permissões ou interface.
- Pasta principal do WebApp e candidata publicada anterior não receberam alterações de produto. Nenhum Git de escrita.

## Fatos reproduzidos e corrigidos

Referências abaixo são da candidata isolada, não da pasta principal.

1. **Destinatários acoplados:** comprador e aviso interno só avançavam juntos. Agora cada um respeita sua opção; a função final também bloqueia destinatário desligado. Fontes: `lib/contratacao/entrega-contexto-v1.ts:10`, `lib/contratacao/entrega-contexto-v1.ts:28` e `lib/contratacao/processar-entrega-contexto-v1.ts:47`.
2. **Renovação sem releitura do pedido atual:** a elegibilidade relia apenas o ciclo. Agora confere estado atual, IDs, valor, vencimento, período e assinatura antes de enviar; cancelamento observado entre mensagens suprime a seguinte. Fontes: `lib/contratacao/processar-entrega-contexto-v1.ts:29` e `lib/contratacao/entrega-contexto-v1.ts:33`. Isso não elimina a janela entre a última leitura e o provedor nem cria uma transação distribuída.
3. **Exceção em uma fila interrompia a outra:** o tratamento passa a ser por destinatário. A falha mantém aquela mensagem pendente sem impedir a outra elegível. Fonte: `lib/contratacao/processar-entrega-contexto-v1.ts:64`.

Reserva condicional, idempotência e resultado incerto em conferência já existiam; foram preservados e testados, sem declarar que todos são novidades deste pacote.

## Conferência dos quatro assuntos

| Frente | Prova local | Limite / próxima ação |
|---|---|---|
| Falhas | Controles OFF bloqueiam antes do banco/provedor; destinatários independentes; resposta incerta não reenvia automaticamente; erro isolado de fila não interrompe a outra. | Investigar pelo pedido/cobrança/outbox e ID do provedor. Não limpar reserva nem repetir a compra por timeout. |
| Renovação | Ciclos pagos/pendentes/vencidos separados; mesma assinatura retomada sem segundo POST; mensagens por cobrança; estado cancelado suprime aviso. | Assinatura existente não comprova pagamento do ciclo. Sem assinatura ou cobrança externa criada neste bloco. |
| Cancelamento/estorno | Eventos intermediários, parcial/integral e replay testados; direito de outro negócio preservado. | Cancelar pedido, inativar/remover assinatura Asaas e devolver valor são atos diferentes. Comandos reais continuam assistidos, sem automação nova ou ação executada. |
| Conciliação | Resposta perdida recuperada por consulta; estado pago preservado quando assinatura pendente; mensagem incerta exige conferência. | Encerrar com IDs/valores/datas/estado e fonte verificável. Aceite de e-mail pelo provedor não comprova caixa de entrada. |

Roteiro detalhado: `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11/docs/qa/operacao-comercial-20-11/ROTINA.md`. Responsável financeiro: Victor, até designação expressa; Central prepara evidência e pacote.

## Testes e compilação

- 71 aprovados, 0 falhas, 0 ignorados em 7 arquivos; incluem 8 novos casos. Banco PGlite descartável, provedores substituídos e rede real bloqueada. Não é a suíte completa do repositório nem prova de compra/e-mail reais.
- Runner: `scripts/conferir-operacao-pacote.py`. Evidência: `docs/qa/operacao-comercial-20-11/testes-final.log` e `testes-status.json` na candidata.
- Novos casos: `scripts/conferir-operacao-comercial-qa.mjs:39` a `:113`, cobrindo os três defeitos, replay, cancelamento e negativos de ambiente/destinatário.
- Fixture local de cancelamento ajustada à restrição existente (`payment_approved_at` nulo no estado cancelado), preservando ledger. Não aplicada remotamente nem oferecida como comando de operação financeira.
- Build Next.js webpack final saiu com código 0, incluindo TypeScript e 63 páginas estáticas; `build-final.log` e `build-status.json`. Usou URL/identificador público fictícios e controles OFF, sem `.env` ou credenciais.
- Duas tentativas anteriores pararam por EBUSY nas dependências compartilhadas do Windows. Dependências isoladas da candidata instaladas offline, sem downloads e sem alterar a árvore compartilhada; compilação final passou. Não foi repetida a suíte sem motivo.

## Controles externos somente leitura

No projeto isolado QA, sete opções relidas como `false`: `V2G_COMMERCIAL_RECURRING_V1_ENABLED`, `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`, `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED`, `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`, `V2G_PAYMENT_EMAIL_ENABLED`, `V2G_CHECKOUT_ENABLED`, `V2G_CHECKOUT_API_ENABLED`. Nenhum valor secreto foi lido ou registrado. O target técnico `production` pertence ao projeto isolado de QA; não é a produção oficial.

Não houve escrita no banco remoto: não é necessário backup/restauração remoto para os ensaios descartáveis deste bloco. Não afirmar aplicação ou recuperação de produção.

## Pacote de revisão

- `docs/qa/operacao-comercial-20-11/pacote-operacao-comercial-qa.zip`, 15 arquivos, SHA-256 `586eed35c96360b547803d62ce0ce48932b46666dca64c2afff1a1a73fbd5fcd`.
- `manifesto.json`: base de 679 fontes, hashes anteriores/novos dos 2 arquivos e ausência de SQL/publicação.
- `alteracoes.patch`: delta revisável dos 2 arquivos. ZIP é pacote de revisão, não artefato de deploy nem suíte autônoma; os ensaios completos rodam na candidata com os helpers/fixtures preservados da base comercial QA.
- Sem `.env`, dependências, saída compilada ou credenciais no ZIP.

## Plano atualizado e próximo ato

Planilha existente reconciliada sem mudar estados, tabelas, opções, formatos ou fórmulas: `Visão geral!A2:A3,C6,F6`, `Próximos passos!H11`, `Novembro — execução!K2:L2`. Valores anteriores e notas preservados; 7 células relidas e três abas conferidas no navegador. H11 resumida para caber na altura existente. Comercial segue em andamento.

1. Victor revisa este pacote; Central publica somente QA em bloco nominal, conservando controles OFF. Sem migração.
2. Central confere a consulta do operador e versão publicada, sem fabricar pedido ou executar operação financeira.
3. Primeira contratação válida, caixa de entrada e novo acesso seguem para quando Victor/Matheus decidirem. Cadastro próprio adiado preservado; não recriar identidade por nome nem repetir pedido do e-mail já confirmado.

Condições/contrato/fiscal, ativação de vendas e prova real não foram encerrados por esta revisão técnica. Nenhuma data de abertura prometida.
