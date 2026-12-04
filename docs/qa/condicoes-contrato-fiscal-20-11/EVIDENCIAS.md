# Evidências e compatibilidade da revisão

Data: 20/11/2026, versão v2. Victor aprovou comercialmente D1–D3 nesta conversa; a minuta foi atualizada. Permanecem pendentes a revisão jurídica final, a orientação fiscal e a autorização de envio. Sem efeito no produto ou em contratos existentes.

## Fontes internas

- `docs/decisoes.md:41`: decisão posterior aceitando CPF ou CNPJ; substitui a exigência antiga de CNPJ. `:67`: semestral à vista com desconto; `:115`: aprovação principal no aplicativo substitui o e-mail como regra principal da decisão de 13/10. `:311`: preço R$ 500 e permanência de seis meses. `:318`: jornada histórica paga → acessa → assina, com anúncio condicionado à assinatura.
- `docs/estado/respostas-bloco-final-victor-contrato-13-10.txt`: suporte 10h–18h, primeira resposta em um dia útil, reunião inicial, poderes e canal contratual. O canal de aprovação foi atualizado pela decisão posterior de 20/10; o texto antigo não foi repetido como regra vigente.
- `docs/contrato-v2g-minuta-teste-2026-10-13-v2.md:3`: expressamente teste interno e sem aprovação para assinatura. §§4/10/11/12/13/15/17 contêm propostas de calendário, prazo de assinatura, continuidade, multas, licença, dados e responsabilidade; não são automaticamente escolhas comerciais confirmadas.
- `docs/estado/fiscal-contrato-07-10.md:3`: orientação atribuída à Contabilizei; campos e alíquotas sujeitos a confirmação. O próprio documento registra a divergência sobre tomador fora do município.
- `docs/estado/n26-revisao-abertura-vendas-17-11.md`: separa primeira compra válida, entrega, contrato e fiscal; agência acessa carteira e clientes não têm login.
- [Processo comercial B2B2B, 19/11](https://docs.google.com/document/d/1uaTFdGa4XkCzXvGmdQYniPh85Y0CBCzNoPmA-LejzoY/edit): agência paga R$ 500/conta, mantém relação e produção de conteúdo; V2G assume operação de tráfego combinada. Proteção comercial ainda depende do instrumento aplicável.
- Decisões diretas desta conversa: foco em agências que produzem conteúdo; geração não é prioridade; não presumir concessão de acesso aos clientes da agência; cadastro próprio de Matheus adiado.

## Confronto com a candidata publicada QA

Raiz conferida: `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`. É a composição publicada na QA; não tratar sua lógica como autorização para produção.

- `lib/contratacao/preco.ts:3`: mensal R$ 500, semestral 5%, anual 12%; os totais conferem com R$ 2.850 e R$ 5.280 por unidade. Não mudados.
- `lib/contratacao/checkout-contexto-v1-servidor.ts:60`: data inicial financeira obtida no servidor em São Paulo ao iniciar checkout. `lib/contratacao/assinatura-apos-3ds.ts:31`: mensal seguinte deriva do primeiro vencimento. Não é automaticamente a data da última assinatura contratual da minuta de outubro.
- `lib/contratacao/competencias-fiscais.ts:9`: prévia interna sem emissão nem presunção de início. `:24` exige mês integral e `:34` exige distribuição aprovada nos antecipados. O registro de outubro de que não existe modelagem fiscal não descreve sozinho toda a capacidade local atual; ainda assim, a prévia não comprova agenda, obrigação durável ou emissor ativo.
- `docs/estado/n26-operacao-comercial-publicada-operador-qa-20-11.md`: QA publicada com 7 controles false, consulta real de operador vazia; produção e banco preservados.

## Divergências tratadas no rascunho

| Tema | Problema encontrado | Tratamento da revisão |
|---|---|---|
| Identidade | Minuta antiga só CNPJ e unidades ligadas ao documento da contratante como se todo ativo fosse próprio. | CPF/CNPJ conforme perfil; agência contratante separada do anunciante e titular do ativo. |
| Aprovação | Minuta de outubro exige e-mail como canal principal. | Respeitar decisão de 20/10 sobre app, com poderes, versão e autoria; manter contingência formal sem confundir aceite do gestor. |
| Ciclo | Minuta começa na última assinatura; QA ancora no primeiro vencimento do checkout. | D1 aprovada comercialmente: assinatura antes do pagamento assistido e calendário alinhado. Redação/implementação final pendentes, sem mudar o produto. |
| Saída | Intenção de saldo integral; fórmula alternativa de teste e prazos sem aprovação jurídica. | D2 escolhida por Victor: 20% do saldo do mínimo com teto de uma mensalidade equivalente por unidade. Validação jurídica pendente; nada executado. |
| Conteúdo/relatórios | Minuta antiga sugere criação incluída e somente painel; foco atual é agência produtora. | Conteúdo pela agência; D3 aprovada para nova oferta: painel e resumo mensal pelo gestor. Sem retroagir contratos, prometer envio automático ou declarar entrega já realizada. |
| Fiscal | Alíquotas antigas, regras de outro município e código não conferido no padrão nacional. | Procedimento assistido e validação única por competência/tomador; automação OFF. |

## Fontes oficiais consultadas

[Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm), arts. 412–413 e 421–424: a revisão de penalidade e disposições de adesão não pode ser substituída por uma fórmula criada no sistema. Não há parecer de validade das cláusulas neste pacote.

[CDC](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm), arts. 2º/49, e [Decreto 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm), arts. 2º/4º/5º: quando aplicáveis, exigem informações, confirmação, meios de conservação/cancelamento e tratamento do arrependimento. A análise B2B2B é concreta; CNPJ não exclui proteções automaticamente. O prazo de sete dias da lei não é o prazo proposto para assinar uma minuta.

[Guia da ANPD sobre agentes](https://www.gov.br/anpd/pt-br/assuntos/noticias/nova-versao-do-guia-dos-agentes-de-tratamento): papéis e cadeia de operadores precisam corresponder às atividades reais. Fornecedores e retenção ficam no anexo a aprovar, sem inventário presumido.

Fontes fiscais detalhadas no procedimento. Foram consultadas páginas oficiais do Planalto, Prefeitura de Curitiba e Asaas em 20/11/2026; a revisão não usa blogs como fundamento fiscal. A Portaria municipal consultada situa a migração de Curitiba em 2025/2026, sem reutilizar como fato o marco federal genérico citado na nota antiga.

## Critérios de aprovação

D1–D3 aprovadas; envio depende de Victor. Jurídico aprova versão e campos finais; Contabilizei valida ficha, competência e saída antecipada. Conferir partes, poderes, unidades, valores e datas de cada venda. Implementação exige bloco próprio. Esta minuta incompleta não pode receber assinatura.

## Limites do bloco

Sem alteração de código, banco, páginas legais ou produção. QA: 7 controles OFF. Sem envio, cobrança, assinatura ou nota. Testes anteriores não repetidos: código inalterado.
