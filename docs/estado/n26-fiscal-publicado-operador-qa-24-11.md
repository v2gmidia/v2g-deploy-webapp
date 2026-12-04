# Correção fiscal publicada somente QA — 24/11/2026

## Resultado confirmado

- Autorização: publicar a correção fiscal de Pedidos somente QA, conferir pela conta do operador e entregar mensagem para Victor enviar ao Gabriel.
- QA: `dpl_CjnEvYiW7NHxSp7xmd3pzCgJRKJX`, READY; alias `https://v2g-webapp-qa.vercel.app` aponta para essa versão.
- Base: `dpl_48NTvSLqrPB6QjP5aNBDidgdG53k`. Manifesto de 693 fontes: uma alterada e 692 preservadas localmente; única mudança em `app/(protected)/pedidos/page.tsx`, dois parágrafos fiscais. SHA-256 novo: `28d910bdbec1196656723702114b1a2f4d730775a9ca58c6be2ed2200fe50a23`.
- 331 fontes visíveis da base remota conferiram com o manifesto. A API retornou árvore parcial (511/877 entradas, 366 omitidas); isso não é auditoria integral dos fontes remotos.
- Removida a apresentação do regime/código histórico como dado fiscal confirmado da V2G. Tela declara a confirmação pendente pela contabilidade responsável e separa vencimento de competência.
- Oito controles de cadastro Auth QA, checkout, financeiro, recorrência e envio reconferidos OFF antes/depois. Nenhuma variável alterada.
- Produção preservada: `app.v2gmidia.com.br` continua em `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`.
- Sem escrita Git, migração, mudança de dados, cobrança, envio, emissão ou ação em anúncios.

## Provas e limites

- Mesma fonte já passou em dez testes dirigidos e tipos; não repetidos sem mudança. A publicação compilou até READY.
- Chrome permanece na sessão do comprador QA, bloqueado corretamente em `/acesso-pendente`. Essa sessão não foi usada como prova do operador.
- Validação concluída após o login privado informado por Victor: navegador interno abriu `https://v2g-webapp-qa.vercel.app/pedidos`, título Pedidos assistidos — V2G, com acesso à Mesa do gestor. Dois pedidos fictícios QA existentes aparecem aguardando pagamento; nenhum pedido criado ou alterado neste turno.
- Preparação fiscal expandida e conferida por leitura da tela e captura: ambos os parágrafos corrigidos estão publicados; regime/código antigo não aparece como parâmetro confirmado. Texto separa competência de vencimento e informa NFS-e automática inativa. Captura: `pedidos-fiscal-operador.jpg` na pasta de evidências.
- Oito controles OFF e deploys QA/produção reconferidos no fechamento. Nenhum formulário submetido, cobrança, envio ou emissão.
- Mensagem ao Gabriel preparada, não enviada. F1–F6 seguem sem confirmação da contabilidade da V2G; a conta da Piligrin não substitui essa fonte.
- Plano atualizado e relido em `Decisões e riscos!B8`; A8/C8:F8 e notas históricas preservados, sem validação restritiva na célula. Revisão de formatação por metadados (Arial 10, quebra automática, alinhamento superior); renderização nativa não conferida porque Google Planilhas pediu login. Aba temporária encerrada, sem solicitar acesso adicional.

## Próxima ação

1. Conferência do operador encerrada; correção de Pedidos concluída somente QA, sem nova publicação neste turno.
2. Victor encaminha a mensagem ao Gabriel; Gabriel identifica o canal legítimo da Contabilizei V2G, ficha/contrato social e emissor atual, por canal privado e sem senha no chat.
3. Contabilidade V2G confirma emitente, tomador, serviço, tributos e competência. Não marcar fiscal nem abertura de vendas como concluídos antes dessa evidência.

Evidências: candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/fiscal-publicacao-qa-24-11/` (`manifesto-publicacao.json`, `resultado-publicacao.json`). Plano: `Decisões e riscos!B8`, mantendo histórico e dependências em E8.
