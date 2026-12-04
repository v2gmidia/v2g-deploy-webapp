# Primeira tentativa do Dúú pronta para revisão, sem geração

18/11/2026. Central. Autorização deste bloco: preparar briefing, materiais e custo completo para revisão, somente QA, antes de ligar geração paga. Nenhuma alteração na aplicação publicada.

## 0. Revisão que falta de Victor

1. Texto e direção: revenda para responsáveis adultos por bares/pontos de venda no estado do Rio de Janeiro, WhatsApp, uma peça quadrada. Cabeçalho com logo atual e rótulos físicos fiéis à referência.
2. Uso no provedor OpenAI dos dois materiais próprios selecionados, especificamente para esta tentativa.
3. Estimativa conservadora de **US$0,53**, reserva proposta de **US$0,75** e teto proposto de **US$1**, com as premissas de entrada e ausência de hard cap externo explicitadas.

Geração paga/worker/escrita HTTP permanecem OFF. Nenhuma decisão ou identidade foi presumida. Após a revisão, ainda é necessário registrar pedido/autorizações pelo fluxo legítimo e preparar a montagem executável isolada, antes da habilitação paga. Não existe pedido operacional nem job neste pacote.

## Pacote para revisar

Pasta: `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/primeira-tentativa-duu-revisao-18-11`.

- `LEIA-ME.md`: briefing, materiais, conta completa e próximos passos.
- `previa.html`: página local de revisão, sem formulário, script, envio ou ação de gerar; referência e quadro de texto/cores claramente identificados.
- `pedido-proposto.json`: payload v1 válido, sem pedido/autor falsos. Hash Python/JS `a21f36e0e8714b51786209ce47b8d38d4524acdf6d26d07d166e0816c8c464ba`.
- `central-proposta.txt`, `bebidas-proposta.txt`: documentos versionados propostos, sem revisor/data inventados.
- `prompt-composto-para-revisao.txt`: 3007 bytes UTF-8, composto pela função atual `pedido_visual`, hash `bc95c120e2aeb945aa2501915e6049ba8ae729e1025be9d4c44f5b9b8ea6276a`.
- `pacote-revisao.json`: destinos QA, seleção de materiais, parâmetros, custo, autorizações pendentes e regras de parada; não é ContextoAprovado executável.
- `fontes-e-premissas-custo.json` e `conferencia-preparacao.json`: fontes, pressupostos, somas Decimal e verificação local.
- `evidencias/`: calculadora oficial, health QA OFF e revisão visual local.

Prévia local aberta em `http://127.0.0.1:3080/previa.html`, servidor vinculado somente a 127.0.0.1 e à pasta deste pacote. Não é publicação QA remota nem alteração do WebApp. Sessão de servidor local `10262` neste turno.

## Briefing e materiais

Saída: uma imagem feed 1088 × 1088 PNG, high, uma chamada, sem retry pago automático, streaming ou publicação.

Texto: “Tenha Dúú Gomes no seu estabelecimento.” / “Chope de vinho para bares e pontos de venda.” / “Peça condições para revenda” / “Beba com moderação.” Paleta existente #2B1B3F, #E9B7F9, #BACC9E.

Materiais futuros de execução, na ordem:

1. Revisão `0b22f424-f70b-457f-845e-c37bb50ddb5f`, bucket privado creative-review, JPEG1254²/484499bytes, SHA256 `0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c`.
2. Logo canônico `36d205ec-8daf-4eb8-a5b0-0faa3a315c1d`, v2g-midia, PNG1000², SHA256 `7df54a27d262554ed72038048c9bb33b097e3ee803dbdfa5be4345684d3b994b`.

A conferência anterior dos bytes do Storage e cadastro está no registro de instalação QA; o health consultado neste bloco continua versão339d0a8e5097 e expõe a prova de inicialização, não uma releitura a cada GET. A futura execução deve revalidar tudo. A cópia local da arte mantém o hash real. O JPEG do logo fornecido por Victor, SHA256 `08cedcfb312278a3f65a72eb908ea722cee8b2774139f27f4e1c1db2fe5a4dae`, é somente prévia visual: não substitui o PNG canônico nem recebe seu hash.

Direção proposta: produto à direita, chamada legível à esquerda, logo atual no cabeçalho. Não reutilizar o letreiro gráfico antigo como marca principal; preservar rótulos físicos, sem trocar marca impressa/inventar embalagem. Sem pessoas/mãos, praia, freezer não confirmado, preço, fardo, promoção, site/telefone/QR ou condição não confirmada. Divergência exige revisão, não retry automático.

## Custo integral de planejamento

Consulta oficial em 18/11/2026: tarifário Images > Standard > All models e calculadora selecionada GPT-Image-2/high/1088×1088. Lote/cache não usados. Nenhum material foi enviado para obter contagem.

| Parte | Premissa explícita | US$ |
|---|---|---:|
| Texto de entrada | 8000 tokens de planejamento ×5/milhão; prompt3007bytes +margem | 0,040000 |
| Arte de entrada | Envelope16384tokens ×8/milhão | 0,131072 |
| Logo de entrada | Envelope16384tokens ×8/milhão | 0,131072 |
| Saída | Calculadora oficial7336tokens ×30/milhão | 0,220080 |
| Total | Soma Decimal | 0,522224 |
| Apresentação para revisão | Arredondamento para cima | 0,53 |
| Reserva proposta | Ainda não reservada | 0,75 |
| Teto interno proposto | Ainda não autorizado | 1,00 |

Os tokens de entrada são envelopes conservadores escolhidos pela Central, **não uma contagem do GPT Image 2 nem um limite provado**. A documentação consultada separa visão e geração/edição; não oferece contagem offline específica para esses dois arquivos. A fórmula histórica de GPT Image 1 e o contador de modelos de visão não foram usados como prova de contagem desse modelo.

O total inclui texto + imagens de entrada + saída, sem outra chamada de modelo prevista. Não é fatura nem garantia de custo máximo externo. Conversão BRL, tributos e taxas do meio de pagamento não cotados; infraestrutura contratada e trabalho humano são separados. Mídia Meta R$3mil não é orçamento de geração. A estimativa histórica0,141 de saída é substituída no pacote por0,22008 da calculadora; código legado/log publicado não foi alterado nem usado como faturamento real.

Fontes: https://developers.openai.com/api/docs/pricing#image-generation ; https://developers.openai.com/api/docs/guides/image-generation#calculating-costs ; https://developers.openai.com/api/docs/guides/images-vision#calculating-costs . Modelo gpt-image-2 consta como deprecated, com shutdown10/02/2027 na fonte https://developers.openai.com/api/docs/deprecations ; conservado o modelo integrado, sem migração/fallback silencioso.

## Conferências e limites

- Materiais locais intactos, limites reais do payload, hash Python/JS igual, prompt da função atual e soma entrada+saída/reserva/teto conferidos localmente.
- Conferidor bloqueia rede e leitura de envfiles. Ruff e mypy do conferidor aprovados. CTA alinhado ao texto de revisão, sem mudar produto publicado.
- Não repetidas suítes da instalação, testes remotos de geração/worker ou consultas de banco já encerradas sem alteração.
- Zero chamadas de geração, zero uploads ao provedor, zero escritas de banco, migrações, deploys, alterações de credenciais, produção, Meta/anúncios ou verba. Nenhum commit/push.
- Os estados de aprovação, custo real, reserva efetiva e IDs operacionais continuam ausentes. Cauã ainda deve revisar uma eventual imagem na própria sessão; isso não aconteceu neste bloco.

Plano existente atualizado em oito células: `Visão geral!C10:D10,F10:G10` e `Novembro — execução!I12:L12`. Valores e notas relidos, histórico e Em andamento preservados. Visão geral conferida visualmente no Google Sheets, sem alterar layout. Prévia local aberta e capturada integralmente em `evidencias/revisao-primeira-tentativa.jpg`, materiais/textos/custo legíveis. Próximo responsável: Victor revisa pacote; Central prepara execução legítima após a decisão, mantendo uma tentativa e sem anúncio.
