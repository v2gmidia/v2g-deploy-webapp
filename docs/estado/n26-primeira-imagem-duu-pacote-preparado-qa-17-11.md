# Primeira imagem do Dúú — pacote preparado para QA

**Data:** 17/11/2026. **Resultado:** briefing, materiais e teto proposto prontos para revisão; **nenhuma imagem gerada**. Este registro não autoriza o próximo bloco.

## 0. Decisão pendente e próxima ação

Victor revisa a [prévia local](http://127.0.0.1:3053/previa.html), o texto e o teto nominal **proposto de US$ 1,00 para uma tentativa**. Não é autorização de gasto, estimativa integral ou garantia dura de faturamento do provedor.

**Próximo trabalho da Central:** preparar/adaptar contexto tipado de materiais próprios para Dúú na QA, mantendo geração/worker OFF, revisar fontes e testar. O contrato atual é de barbearia; não transformar o anunciante em barbearia nem remover a guarda. Mostrar pacote executável antes de qualquer ativação paga. Cauã só decide pela própria sessão; aprovação da arte não equivale a publicação.

## 1. Escopo e fatos verificados

Autorizado: preparar a primeira imagem com o que existe, briefing, materiais e teto de custo, e mostrar antes de ligar a geração paga. Sem produção/anúncios.

Consulta somente leitura ao projeto QA **zskpijnqgkqwxksqmzmf**, nome v2g-webapp-qa. Nenhum cliente barbearia confirmado. Notta/Brotherhood ainda sem entrada; não criada conta de teste.

Dúú confirmado no vínculo **piligrin-duu**, agência Piligrin. Legado compartilha business_id 9cb85308-02cc-4ce7-bacf-15be77f9ba5e e a linha businesses ainda se chama Piligrin. Nenhum rename ou separação nesta preparação.

Fonte QA: businesses.onboarding.respostas e marca, agency_advertisers, creatives e creative_review_requests. Dados confirmados: chope de vinho, foco revenda para bares/pontos de venda, todo o estado do RJ, destino WhatsApp, sem site, cores #2B1B3F / #E9B7F9 / #BACC9E. Referência de preço aproximada não foi incluída. Os R$ 3 mil de monthly_budget são de mídia, não verba da IA.

### Materiais

- Logo original JPEG fornecido por Victor, 60023 bytes, SHA-256 08cedcfb312278a3f65a72eb908ea722cee8b2774139f27f4e1c1db2fe5a4dae. Copiado intacto para a proposta.
- Cadastro creatives 36d205ec-8daf-4eb8-a5b0-0faa3a315c1d aponta para logo PNG, hash registrado 7df54a27d262554ed72038048c9bb33b097e3ee803dbdfa5be4345684d3b994b. **Não é o mesmo arquivo JPEG**. Antes de executar, recuperar/conferir PNG canônico; sem reupload nesta preparação.
- Arte Cauã: 484499 bytes, SHA-256 0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c, exatamente igual ao cadastro QA da revisão 0b22f424-f70b-457f-845e-c37bb50ddb5f. Status approved_for_manual_publish, não publicação confirmada.
- Arte anterior tem logo antigo; a proposta usa marca atual. Aprovação manual anterior não é consentimento já registrado para IA. Nenhum envio ao provedor.

## 2. Proposta editorial — ainda não aprovada

- Uma imagem de feed 1088×1088 PNG.
- Título: **Tenha Dúú Gomes no seu estabelecimento.**
- Apoio: **Chope de vinho para bares e pontos de venda.**
- Chamada: **Peça condições para revenda**
- Rodapé: **Beba com moderação.**
- Produto real, logo atual, composição menos carregada. Sem inventar embalagem, telefone, site, preço, quantidade, promoção, frete, margem ou resultado.

É uma proposta com materiais existentes, não uma imagem IA pronta nem peça final aprovada. Sem publicação.

## 3. Compatibilidade real e limite do custo

**FATO código:** backend src/imagem/geracao_contrato.py:50 restringe referência v2 a barbearia; src/api/geracao_app.py:172 exige contexto v2 no modo nominal QA. src/imagem/geracao_contexto_existente.py:65 continua sem formar um contexto aprovado (retorna None). Não usar v1/generic como atalho.

**INTERPRETAÇÃO / próximo desenho:** preservar guardas e estender o mesmo gerador com contexto explícito de materiais próprios/indústria de bebidas, fontes revisadas e proveniência. Não falsificar referência pública, ID de biblioteca, consentimento ou pedido.

**FATO código:** src/imagem/openai_client.py:56 usa feed1088; :72 possui US$0,141 de saída histórica, que não é orçamento completo; :254 tem caminho gerar_uma_vez. Proposta usa esse caminho sem retry pago, uma saída, gpt-image-2 quality high. O serviço atualmente publicado é estrutural; não basta ligar flag.

Preços oficiais consultados em 17/11: https://developers.openai.com/api/docs/pricing — por milhão tokens, imagem entrada US$8, saída US$30, texto entrada US$5 standard. Estimativa integral e custo real permanecem **null**; nenhuma chamada paga no bloco. O teto nominal US$1 só serve após pré-voo/reserva integral aprovada; não prova hard cap externo. Timeout/resultado incerto: reconciliar, sem repetição automática. Mídia Meta separada.

Modelo atual em depreciação desde10/11/2026, encerramento10/02/2027: https://developers.openai.com/api/docs/deprecations. Disponível na data deste pacote; substituição futura separada, sem fallback silencioso.

## 4. Entregáveis e conferência desta preparação

Pasta: C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/primeira-imagem-duu-preparacao-17-11/

- LEIA-ME.md — briefing, fontes, orçamento e sequência;
- manifesto.json — ambiente nominal, IDs reais existentes, materiais, pendências, custos desconhecidos como null; sem IDs fabricados de pedido/job/aprovação;
- prompt-proposto.txt — rascunho não enviado;
- assets/ — duas imagens originais sem alteração;
- previa.html / previa-conferida.jpg — quadro da proposta e captura;
- conferencia-local.json — 11 conferências documentais locais aprovadas.

Conferido: hashes/tamanhos, identidade da arte com QA, distinção JPEG/PNG, uma tentativa sem retry, paid OFF/sem job/sem custo inventado. Prévia visual no Chrome: materiais carregados e sem overflow horizontal; captura salva. Não são testes do runtime/contexto novo, que não foi implementado.

Planilha existente: Visão geral C10/D10/F10/G10 e Novembro — execução I12:L12 atualizados; oito células relidas, notas/histórico e formato preservados, estado Em andamento e responsável mantidos. Navegação nativa aberta; enquadramento completo da linha não certificado, sem redimensionar/restilizar o arquivo. Link: https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit

Não repetidos health/testes já encerrados, pois não houve mudança de código. Nenhum backup novo ou migração necessário: nenhuma escrita no banco.

## 5. Parada

Preparação entregue. **Zero geração paga, zero nova imagem, zero registro operacional de pedido/consentimento/custo, zero publicação neste bloco.** Não criados aprovadores/identidades/campanhas fictícios. Produção, anúncios, verba Meta, cobranças, envios, credenciais e n8n intocados. Sem commit/push/merge/deploy.

Aceite futuro continua sendo: arte privada → Cauã legítimo vê imagem/decide → Piligrin vê retorno do mesmo anunciante, com prova de isolamento e custo reconciliado. Não afirmar esse aceite com a prévia documental.
