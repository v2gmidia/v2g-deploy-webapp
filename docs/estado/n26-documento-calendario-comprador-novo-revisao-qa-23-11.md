# Documento e calendário do comprador novo preparados para revisão — QA — 23/11/2026

## Autorização e resultado

Victor autorizou preparar o documento e calendário desta contratação somente QA, testar e mostrar antes de assinar, liberar anunciantes, cobrar ou ligar envios. Resultado: **prévia documental local de sete páginas vinculada ao pedido QA existente**, mais calendário estruturado e sete conferências locais aprovadas. Nenhuma publicação, nova versão no banco ou modelo final declarado.

Pedido: `a9d5bbc1-ebd1-4e00-933a-ed88618bdfb6`; contexto `194531b0-760a-4d7c-b141-49b709a81697`; comprador `61b586c9-600e-4a84-bf45-ef2e388f40c3`; unidade `65e7e7e5-11ae-4f53-aa1f-f19d5a0695d2`. Contratante e anunciante são explicitamente fictícios e separados de Nota, Piligrin e Dúú.

## Conteúdo preparado

- Fonte: minuta `b2b2b-revisao-2026-11-20-v2`, preservada. SHA-256 `c1de04b895ba217700225aa66a0908ad918fc97951963414c0c2d753d8170a53`.
- Identidade, titular confirmado, quantidade, preço e periodicidade relidos do pedido canônico QA. CPF/CNPJ sintético não apresentado como qualificação jurídica válida.
- Uma conta mensal de R$ 500; seis ciclos; total ilustrativo de R$ 3.000, sem cobrança. No corpo derivado foram retirados apenas preços de planos não selecionados e equivalentes mensais de outros planos.
- Proposta de ensaio: início/primeiro vencimento em **15/12/2026**, aniversários em 15/01, 15/02, 15/03, 15/04 e 15/05/2027. Sexto ciclo termina antes de 15/06/2027. **Data sugerida, não combinada ou agendada**, sem agreedAt/reference preenchidos.
- Permanência e saída preservadas como condições comerciais da minuta; nenhuma multa aplicada/automatizada.
- Qualificações da pessoa jurídica V2G e da agência, representantes/poderes, plataforma/conta, teto de mídia, aprovadores e canal/prazo do resumo mensal permanecem explícitos para conferência. Não assumido CNPJ Piligrin nem dados de outros clientes.
- Acesso da agência à carteira e ausência de login do cliente final preservados no texto; entrega de imagem paga não adicionada ao escopo.
- Não há campo de assinatura no PDF.

## Por que a prévia não foi registrada como contrato final

O formulário publicado exige `ModeloContratoQa.status=released_for_signature`, fonte real da liberação e acordo datado. Fonte: `lib/contratacao/contrato-calendario-qa.ts` e `FormContrato.tsx` da candidata. O pedido atual é fictício, sem esse acordo/modelo final específico; a instrução é mostrar para revisão. Não foi fabricada a liberação nem escrito diretamente no banco para contornar o operador.

A página publicada continua em **Preparação do contrato**. A nova entrega é o PDF local para revisão, e não uma nova etapa publicada no aplicativo. Não houve necessidade de trocar sessão ou pedir senha.

## Verificações e limites

`conferir-proposta.mjs`: **7/7**, zero falhas. Conferiu IDs, preço/quantidade, calendário pelo helper real (incluindo ano/fevereiro), ausência de aceite/liberação/prova, bloqueio específico por `template_not_released` e `agreement_evidence_missing` sobre um pedido local válido, e zero chamadas aos provedores substituídos.

`preparar-pdf.py`: PDF de sete páginas, sem formulário, texto extraído com pedido/unidade/datas corretos, planos extras ausentes, renderização de todas as páginas. Páginas inspecionadas; cabeçalho Ciclo ajustado para não quebrar a palavra. PDF final SHA-256 `a83fca8c1f30ceb20335d0e367a6ff2cf9e29346428a71ebdd237c4d0945e60c`.

Leitura posterior QA: `awaiting_payment`; checkout e criação de pagamento não iniciados; nenhum charge/subscription; zero versões e reservas documentais do pedido; zero memberships do comprador.

Oito controles QA relidos OFF, sem descriptografar segredos: Auth excepcional, recorrência, checkout comercial, disparo comercial, financeiro, e-mail de pagamento, checkout público e API de checkout. Não foram alterados neste bloco. Nenhuma alteração remota executada.

Prova limitada a preparação/conferência documental e controles, sem assinatura, integração jurídica, pagamento real ou novo acesso. Não executado build/suíte geral porque não houve alteração no produto.

## Entrega e próxima ação

Diretório: `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/proposta-comprador-novo-23-11`.

- `contrato-e-calendario-QA-para-revisao.pdf`: documento para Victor revisar.
- `proposta.json`, `calendario-proposto.csv`, `documento-para-revisao.md`: fonte estruturada/editável.
- `verificacao-documental.json`, `validacao-proposta.json`, `controles-qa.json`: evidências sem segredos.

**Responsável seguinte: Victor**, revisar documento e data proposta. Depois, Central poderá completar a qualificação e registrar uma proposta somente com os fatos e autorizações efetivamente conferidos. Este bloco não autoriza assinatura, liberação final, pagamento, envio ou produção.

Sem migração, publicação, Git de escrita, cobrança, envio, anúncio ou mudança em produção.

