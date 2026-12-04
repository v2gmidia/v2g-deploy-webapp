# Comercial: resposta fiscal e prova integrada local — 23/11/2026

## Resultado deste acompanhamento

Autorização: conferir a Contabilizei e avançar nas outras pendências comerciais somente QA, cobranças/envios OFF, sem produção. Victor acrescentou que amigos advogados revisaram a minuta, consideraram adequada sem alterações e autorizou continuar. A revisão jurídica fica registrada como favorável por relato de Victor, sem exigir nova revisão para este bloco e sem representar assinatura real de contratação.

### Resposta fiscal: bloqueio identificado

Busca dirigida no Gmail encontrou resposta humana de Pedro/Contabilizei, recebida em **23/11/2026 às 11h02 de Brasília**, assunto `Chamado Atualizado (30397616) Re: V2G | Revisão fiscal antes da primeira contratação | Pacote v2`, mensagem/fio `1a208b7449a4c80f`. O domínio remetente é o mesmo do canal confirmado; cabeçalhos indicam SPF/DKIM/DMARC válidos.

A Contabilizei informou que o e-mail usado não está cadastrado como responsável da empresa e não consegue analisar o CNPJ por esse canal. Orientou usar o e-mail cadastrado ou o menu **Fale com a Gente** do portal. Não houve validação de município, código, competência, retenções, alíquotas, emissor ou tratamento de multa/devolução. F1–F6 continuam pendentes.

O atendimento por e-mail usa 30397616; o bot do WhatsApp havia informado 30397671. Ambos preservados, sem afirmar vínculo ou abrir novo chamado. [Resposta no Gmail](https://mail.google.com/mail/u/?authuser=victor.cabral%40v2gmidia.com.br#all/1a208b7449a4c80f).

Não havia portal Contabilizei aberto no inventário dos navegadores. Foi solicitada a Victor apenas a identificação do e-mail cadastrado ou uma sessão autenticada no portal, sem senha/código. Nenhuma mensagem repetida, alteração cadastral ou novo usuário criado para contornar o bloqueio. Este bloco não pede nova credencial do aplicativo V2G.

### Prova integrada adicional, sem chamada externa

Uma lacuna de prova foi fechada na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`: contrato e recorrência já tinham testes próprios, mas ainda não havia uma asserção combinando o registro documental persistido, a próxima mensalidade, as duas filas desligadas e a cobertura nominal escolhida pelo comprador.

Adicionado um caso em `scripts/conferir-contrato-calendario-qa.mjs`, usando o banco descartável e adaptadores existentes. Não houve alteração do produto. Resultado: **65/65 testes dirigidos aprovados, zero falhas ou ignorados**, duração aproximada de 30,4 segundos. O conjunto anterior tinha 64 testes; o novo caso é parte dos 65, não se somam os dois resultados. Tipos/build do produto publicado permanecem os anteriores; sem mudança de fonte, não foram repetidos.

O novo caso comprova localmente:

1. Contrato com prova fictícia identificada não aprova pagamento nem escolhe anunciante.
2. O evento financeiro simulado mantém o calendário e cria uma única assinatura simulada para o mês seguinte.
3. Renovação e replay preservam o contrato e sua reserva; não há segundo POST simulado de pagamento/assinatura por repetição.
4. Primeiro ciclo e renovação deixam duas mensagens de comprador e duas internas preparadas (`queued`), com **zero envio** e zero criação de usuário.
5. Pagamento sem destino escolhido não concede cobertura. Depois da escolha explícita, apenas uma das duas unidades da fixture fica vinculada; outro comprador não lê e o mês seguinte não pago não fica coberto.
6. ID/hash/versões do documento continuam idênticos após a renovação e a escolha do destino.

As flags de pagamento são ligadas exclusivamente no ambiente sintético em memória para exercitar os módulos, com transporte Asaas substituído e fetch de e-mail interceptado. O novo cenário mantém a entrega desligada. Isso **não cria cobrança Sandbox ou produtiva, não envia e-mail real, não atribui identidade/sessão remota e não substitui prova com comprador real**.

Evidências na candidata: `docs/qa/contrato-calendario-integrado-21-11/tests.log`, `tests-status.json` e caso `contrato → renovação → filas OFF → cobertura escolhida`. A instalação/publicação anterior da QA permanece `dpl_Fz3TCnt6NjNuyhStAko1Wp6uiSAQ`; não foi necessário publicar de novo para adicionar um teste local.

### Controles e plano

Metadados Vercel relidos sem descriptografar segredos no projeto isolado `v2g-webapp-qa` (`prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`). Permanecem `false`: `V2G_COMMERCIAL_RECURRING_V1_ENABLED`, `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`, `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED`, `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`, `V2G_PAYMENT_EMAIL_ENABLED`, `V2G_CHECKOUT_ENABLED`, `V2G_CHECKOUT_API_ENABLED`. Nenhuma configuração alterada.

Plano existente atualizado em 15 células únicas, com valores anteriores/notas preservados e formato/validações relidos sem mudança: `Visão geral!A2:A3,C6:D6,F6`; `Próximos passos!A3:A5,H9,H11`; `Novembro — execução!K2:L2`; `Decisões e riscos!B8:C8,E8`. Comercial continua Em andamento; primeira compra não marcada concluída. Revisão favorável relatada e fiscal bloqueado pelo remetente substituem pendências genéricas anteriores. Não se promete data de abertura com essa dependência externa.

Conferência visual nativa das quatro abas a 100%, com capturas em `docs/qa/comercial-acompanhamento-23-11/`. Quatro textos foram encurtados para caber na altura existente. Na janela inicialmente estreita, algumas colunas estavam fora da área visível; no restante da conferência, o Chrome passou a apresentar área maior. Algumas notas históricas sobrepostas ocultaram células vizinhas; valores completos, formatos e validações foram conferidos pelo conector, sem alegar leitura visual de todas as notas. Sem mudar zoom, tamanho das linhas/colunas ou estrutura das tabelas.

## O que falta, em ordem

| Ordem | Ação | Responsável | Encerramento |
|---|---|---|---|
| 1 | Retomar a análise fiscal por canal cadastrado | Victor fornece o acesso/canal; Central acompanha | Resposta pertinente de F1–F6, com dados da V2G e exemplos |
| 2 | Preencher a contratação específica e conferir partes, poderes, unidades, datas e assinaturas | Victor + representantes; operador confere | Documento final dessa contratação, não o pacote de revisão, ligado ao pedido exato |
| 3 | Conferir o caminho positivo na QA pela sessão do comprador legítimo | Central + comprador, quando Victor decidir trazê-lo | Pedido elegível, calendário e leitura autorizada; outro comprador negado; controles OFF |
| 4 | Revisar ativação e primeira contratação válida em bloco próprio | Victor + Central | Autorização concreta para pagamentos/envios; confirmar pagamento, recebimento dos e-mails e acesso nominal |

O retorno favorável da minuta não aciona sozinho a liberação do modelo em registros de pedidos nem cria assinatura. A ausência de comprador elegível na QA continua sendo limite da prova remota anterior; não foi criada contratação fictícia para mudar isso. Não reabrir testes/conferências encerrados sem mudança ou nova evidência.

Sem migração, publicação nova, Git de escrita, cobrança, envio, nota fiscal, alteração em produção ou ativação de controles neste acompanhamento.
