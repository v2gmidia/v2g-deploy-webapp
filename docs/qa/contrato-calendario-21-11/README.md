# Contrato e calendário da primeira contratação assistida

Atualização: o bloco de implementação local autorizado posteriormente está na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`. Consulte `docs/qa/contrato-calendario-integrado-21-11/REVISAO.md` nessa candidata e o checkpoint `docs/estado/n26-contrato-calendario-implementado-local-qa-21-11.md` no projeto principal. O texto abaixo preserva o estado do protótipo anterior; não é o relatório da implementação nova. Nenhuma migração ou publicação remota foi feita.

Preparação de 21/11/2026, exclusiva para revisão na QA. Nenhuma mudança foi aplicada ao aplicativo publicado, banco ou provedores. Cobranças e envios continuam desligados. O protótipo não é importado por rotas, actions, jobs ou webhooks.

## O que Victor verá antes de aplicar

| Etapa | Hoje, na candidata publicada | Ajuste preparado para revisão |
|---|---|---|
| Documento | Preparo da assinatura exige pagamento já confirmado | Permitir preparar o contrato antes do pagamento, preservando identidade, versão final, poderes e prova de assinatura |
| Data inicial | Checkout usa a data de abertura da página/servidor | Ler início e primeiro vencimento da mesma proposta aceita e assinada; jamais substituir por “hoje” silenciosamente |
| Mensalidade seguinte | Derivada do primeiro vencimento do provedor | Conferir aniversário contratado e parcela exata; primeiro mês avulso e recorrência seguinte sem duplicação |
| Alteração depois do aceite | Não existe pacote documental que congele todos esses termos | Qualquer mudança de agência/unidade/preço/datas invalida o vínculo com a prova anterior e exige nova conferência/aceite |
| Pedido com intenção financeira existente | Reserva e reconciliação existentes | Preservar o pedido e conciliar; não recriar cliente/cobrança/assinatura nem mudar data de contrato existente |
| Fins de mês | Ajuste sequencial pode mudar o aniversário nos meses seguintes | Datas 29–31 ficam como exceção pendente de regra expressa, sem impor dia 28 ou alterar vencimento automaticamente |

Fluxo proposto: proposta e unidades conferidas → modelo final liberado para assinatura → assinaturas e poderes comprovados → calendário aceito conferido → revisão operacional → pagamento habilitado somente em bloco próprio → confirmação canônica do pagamento → acesso das unidades corretas → assinatura recorrente para o próximo ciclo.

O cliente pode consultar sua proposta/contrato sem comprovação de pagamento; isso não concede uso de contas de outros anunciantes, cobertura paga ou autorização de anúncio. O mecanismo de acesso documental ainda precisa ser desenhado/integrado; este protótipo não o implementa.

## Material preparado

`proposta-qa.ts` é um planejador puro. Compara agência, pedido, contexto, snapshot, unidades, preço e calendário ao hash dos termos do documento. Exige modelo final liberado, prova do documento com todas as partes e referências de poderes, datas de acordo/assinatura/verificação coerentes e ausência de intenção financeira anterior. Aceita evidência externa conferida por operador legítimo ou retorno verificado de provedor; não cria identidade nem confirma assinatura por declaração do navegador.

O resultado é sempre uma proposta: `canCharge=false` e `canSend=false`, inclusive no caminho coerente. Entradas de aprovação/signatários dos testes são fixtures locais identificadas, não representantes ou pareceres reais.

Escopo de calendário do ensaio: mensal, datas de 1 a 28, seis ciclos previstos e fuso de São Paulo. Antecipados, datas 29–31, primeiro ciclo parcial e início vencido ficam bloqueados ou pendentes neste recorte. Não inferir competência fiscal a partir desse calendário. O filtro de dias não foi aplicado ao checkout e precisa ser apresentado a Victor como limite da proposta.

## Integração futura, não aplicada

Base lida: `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`. Arquivos a considerar no próximo bloco:

- `lib/contratacao/preparo-assinatura.ts`: retirar a dependência de pagamento apenas do caminho assistido prévio, mantendo o legado e suas guardas; nova chave deve incluir versão e PDF exatos.
- `lib/contratacao/checkout-contexto-v1-servidor.ts`: carregar novamente a identidade e os termos persistidos no servidor antes da reserva; deixar de fabricar o primeiro vencimento por data corrente nesse recorte.
- `lib/contratacao/checkout-contexto-v1.ts`: exigir a pré-condição documental no caminho assistido, preservando todas as travas existentes, piloto fechado, reserva e reconciliação. Não converter o planejamento puro em autorização direta de POST.
- `lib/contratacao/assinatura-apos-3ds.ts` e `recorrencia-contexto-v1.ts`: conferir o calendário contratado e o recebimento exato, mantendo 3DS, idempotência, reserva e vínculo de parcelas.
- Persistência: definir registro aditivo/imutável dos termos, referência de prova do PDF/signatários e vínculo por agência/pedido/unidade. O schema local de `contract_documents` não comprova sozinho os termos exatos. Não gerar assinaturas de contratos legados, fazer backfill “signed”, alterar cobrança existente ou aplicar DDL por esta preparação.

SQL, rotas, interface autenticada e adaptação dos consumidores não foram implementados ou publicados. Depois de Victor revisar este desenho, o bloco de implementação terá candidato isolado, testes de integração por consumidor e eventual migration apresentada antes de aplicar. Nenhuma página legal foi editada.

## Critérios do próximo bloco

Uma agência legítima consulta e assina apenas seu instrumento e suas unidades. Rascunho ou assinatura incompleta bloqueia preparo financeiro. Contrato conferido antes do pagamento não fica preso na exigência inversa de pagamento prévio. Data/preço/unidades diferentes não reutilizam o aceite. Pedido já iniciado entra em conciliação, sem nova cobrança. Webhooks e intenção repetidos não criam outro ciclo. Eventos de assinatura não confirmam pagamento, e pagamento não confirma NFS-e. Provas reais externas continuarão separadas dos testes locais.

## Revisão jurídica no radar de Victor

Pacote jurídico preparado em 20/11 preservado. Victor confirmou que ainda não há advogado; acompanhamento é obter indicação e, se decidir contratar, revisão profissional pontual. Não é requisito legal geral de contratar advogado, não foi contratado prestador e a IA não produziu parecer. Modelo final ainda precisa concluir campos e redações pendentes antes de uso.

## Stories para Victor publicar

Tem algum advogado ou advogada de contratos empresariais por aqui? Preciso de uma revisão pontual do contrato da V2G com agências parceiras. Se você atende ou conhece alguém, me chama no direct!
