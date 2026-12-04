# Condições, contrato B2B2B e fiscal — revisão preparada

20/11/2026. Bloco autorizado: conferir o existente, preparar o que falta e apresentar para revisão. Não é liberação para assinatura, ativação financeira ou emissão fiscal.

## Entrega

- [Documento editável no Drive](https://docs.google.com/document/d/1xKugwKF3nHgwMI_Wik7UmEp61Im097tvhfy9Ppwp9dg/edit), título `V2G | Condições, contrato B2B2B e procedimento fiscal | Revisão 20-11-2026`, salvo em `V2G | Empresa / 03 Operação / 02 Playbooks e qualidade`. Sem mudança de permissões.
- Fontes locais: [revisão executiva](../qa/condicoes-contrato-fiscal-20-11/REVISAO.md), [minuta](../qa/condicoes-contrato-fiscal-20-11/MINUTA-B2B2B.md), [procedimento fiscal](../qa/condicoes-contrato-fiscal-20-11/PROCEDIMENTO-FISCAL.md) e [evidências](../qa/condicoes-contrato-fiscal-20-11/EVIDENCIAS.md).
- [PDF exportado do documento](../qa/condicoes-contrato-fiscal-20-11/REVISAO.pdf): 12 páginas; revisão executiva nas páginas 1–2, minuta nas 3–7, fiscal nas 8–10, evidências nas 11–12. SHA-256 `6fbd2a40d98a8ef7ebeb92ca1b3dcdc9d713eb79b0c7e89e81c4f397006e8fd4`.

## Confronto com as fontes

FATOS: `docs/decisoes.md:41` aceita CPF/CNPJ; `:67` registra o semestral com desconto; `:115` estabelece aprovação principal pelo aplicativo, superando a regra antiga de e-mail principal; `:311` registra R$ 500/mês e seis meses de permanência; `:318` registra a ordem histórica pagamento → acesso → assinatura. A minuta de outubro é explicitamente de teste (`docs/contrato-v2g-minuta-teste-2026-10-13-v2.md:3`). Não foi localizada aprovação jurídica final nas fontes examinadas.

Na candidata publicada `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`, `lib/contratacao/preco.ts:3` confirma os preços; `lib/contratacao/checkout-contexto-v1-servidor.ts:60` ancora o primeiro vencimento na data do checkout; `lib/contratacao/assinatura-apos-3ds.ts:31` deriva dela o próximo vencimento. Isso não é automaticamente a última assinatura contratual prevista no teste de outubro. A prévia fiscal de `lib/contratacao/competencias-fiscais.ts:9` não emite nota, exige mês integral (`:24`) e distribuição aprovada para antecipados (`:34`).

A orientação atribuída à Contabilizei em `docs/estado/fiscal-contrato-07-10.md` é histórica: não constitui confirmação atual de cadastro, código nacional, alíquota, competência, retenção ou emissão. Fontes oficiais foram consultadas e vinculadas no procedimento/evidências; nenhuma alíquota foi aplicada.

## Decisões pendentes de Victor

1. **D1 — ordem/calendário:** proposta de assinar a versão final antes de habilitar o primeiro pagamento assistido, alinhando início e vencimento. Altera a ordem histórica e NÃO foi adotada. Se mantida a ordem antiga, conciliar calendário, prazo de assinatura e restituição antes de ativar.
2. **D2 — saída:** seis ciclos históricos preservados; propor ao advogado 20% do saldo restante, limitado a uma mensalidade equivalente por unidade, sem recomposição cumulativa de descontos. Nem essa alternativa nem cobrança integral do saldo têm aprovação jurídica comprovada; nenhuma fórmula foi executada.
3. **D3 — relatório:** proposta de painel e resumo mensal curto preparado pelo gestor para a agência. O resumo é nova entrega proposta; a decisão antiga previa painel. Não há automação de relatório prometida.

Advogado deve validar a versão contratual exata e seus campos; contabilidade deve validar ficha, código/cadastro, competência/valores, retenções, municípios, prazos e cancelamento/substituição. Nenhum pedido foi enviado a terceiros neste bloco.

## Conferência documental e plano

Documento nativo lido de volta: 155 parágrafos conferidos. PDF final: 12 páginas, sem páginas vazias ou texto fora dos limites; páginas 1, 3, 8 e 12 inspecionadas visualmente. Isso não é parecer jurídico/contábil.

[Plano existente](https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit) atualizado em seis células: `Visão geral!A2`, `A3`, `F6`; `Próximos passos!H9`; `Novembro — execução!K2`, `L2`. Conteúdo e notas anteriores preservados nas notas; opções de estado, tabela, fórmulas e formatação não substituídas. Seis células relidas e três abas conferidas visualmente. Estado permanece em andamento; revisão não marcada como contrato aprovado.

## Limites preservados

Sete controles do projeto isolado `v2g-webapp-qa` conferidos como `false`: `V2G_COMMERCIAL_RECURRING_V1_ENABLED`, `V2G_COMMERCIAL_CHECKOUT_V1_ENABLED`, `V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED`, `V2G_COMMERCIAL_FINANCIAL_V1_ENABLED`, `V2G_PAYMENT_EMAIL_ENABLED`, `V2G_CHECKOUT_ENABLED`, `V2G_CHECKOUT_API_ENABLED`. Rótulo de ambiente Production desse projeto isolado não significa ambiente oficial. Nenhum controle foi alterado.

Sem alteração de código, dados, banco, páginas legais, credenciais ou produção. Sem commit, push, deploy, cobrança, envio, assinatura ou NFS-e. Contratos antigos preservados. Os 71 testes do bloco anterior não foram repetidos porque não houve mudança de código.

## Próxima ação e responsável

Victor: D1–D3. Central: incorporar decisões no documento de revisão. Jurídico/Contabilizei: aprovar seus recortes com fonte/versão identificadas. Central: apresentar o delta de LP/checkout/contrato/fiscal antes de implementar. Abertura financeira e primeira contratação continuam dependentes de bloco próprio; não há data de abertura prometida.
