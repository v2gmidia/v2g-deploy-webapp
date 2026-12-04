# Dúú — próxima tentativa proposta para revisão — 19/11/2026

**Estado: proposta preparada, sem autorização de execução. Somente QA.** Nenhuma imagem nova, geração paga, pesquisa Jev, escrita remota ou publicação neste bloco. Não foi alterado o serviço instalado nem o histórico da primeira tentativa.

## Como a peça deve ficar

Imagem publicitária fotográfica quadrada, **1088 × 1088**, com o produto real em destaque sobre balcão de bar. Chamada à esquerda, garrafas à direita, apoio e convite curtos abaixo da chamada. Fundo roxo `#2B1B3F`, contraste lilás `#E9B7F9`, pequenos detalhes verdes `#BACC9E`. Leitura em celular, com espaço entre produto, logo e texto.

| Pedido do Cauã | Direção para a próxima tentativa | Critério de revisão da saída |
| --- | --- | --- |
| Sem nota no rodapé | Só os quatro textos abaixo podem ser impressos. Pesquisa, auditoria e instruções ficam fora do texto da arte. | Nenhuma nota “Referências Jev”, fonte de pesquisa, identificador ou explicação; manter “Beba com moderação.” |
| Logo integrada ao fundo | Usar o lettering e a faixa verde da **logo atual**, eliminando a área branca e a chapa circular destacada. Fundo contínuo com a composição. | Sem círculo/placa/retângulo aparentes; marca legível e desenho preservado. Não reutilizar a logo antiga da peça campeã. |
| Fonte da peça campeã | Seguir a referência própria: letras altas, estreitas, condensadas, peso forte e textura impressa discreta. Apoio e convite com leitura simples. | Semelhança visual conferida lado a lado com a referência. O nome e o arquivo da fonte exata não foram fornecidos. |

Os quatro textos visíveis, com a copy preservada:

1. **Tenha Dúú Gomes no seu estabelecimento**
2. Chope de vinho para bares e pontos de venda.
3. **Peça condições para revenda**
4. Beba com moderação.

Sem preço, promoção, telefone, site, QR, selo, promessa ou pessoas. Embalagens, formatos e rótulos vêm do material próprio. A integração da logo é uma instrução para a futura imagem, não uma edição já realizada no arquivo original.

## Materiais e referências

- Peça própria de referência: `webapp-criativos-qa/docs/qa/duu-imagem-openai-jev-19-11/materiais/produto-referencia.jpg`; SHA `0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c`. Usada para fidelidade do produto e aparência tipográfica. Inspeção visual realizada neste bloco; não é medição independente do desempenho da peça.
- Logo atual: `materiais/logo.png` no mesmo diretório; SHA `7df54a27d262554ed72038048c9bb33b097e3ee803dbdfa5be4345684d3b994b`. Inspecionada e preservada.
- Mesmas três referências abstratas já selecionadas do Jev: chamada ao dono do estabelecimento, produto em destaque e convite para condições de revenda. Sem nova pesquisa ou envio de imagens de terceiros. O índice do Jev indica pertinência, não conversão ou venda comprovada.
- A imagem anterior com o rodapé incorreto **não será enviada como entrada**. O preparo mantém somente os dois materiais próprios. Uso futuro precisa de autorização própria; não se reutiliza a autorização da primeira tentativa.

## Custo proposto

Plano: uma imagem `gpt-image-2`, qualidade `high`, 1088 × 1088, com dois materiais de entrada. Uma chamada e nenhum retry automático.

| Componente | Envelope de planejamento | Tarifa Standard por milhão | Estimativa USD |
| --- | ---: | ---: | ---: |
| Texto de entrada | 8.000 tokens | 5 | 0,040000 |
| Dois materiais | 2 × 16.384 tokens | 8 | 0,262144 |
| Imagem de saída | 8.192 tokens | 30 | 0,245760 |
| **Total estimado** | | | **0,547904 — cerca de US$ 0,55** |

**Reserva de planejamento: US$ 0,75. Teto sugerido para eventual autorização: US$ 1,00. Ainda não autorizado neste bloco.** Os envelopes são conservadores e não medição nova nem garantia de limite financeiro do provedor por chamada. Não se presume desconto de cache. Sem custo de nova pesquisa Jev; câmbio e tributos não incluídos.

Tarifas conferidas na [tabela oficial Standard](https://developers.openai.com/api/docs/pricing.md), seção Images, em 19/11/2026. A [documentação do modelo](https://developers.openai.com/api/docs/models/gpt-image-2.md) marca `gpt-image-2` como Deprecated; não houve troca automática de modelo. Disponibilidade e custo devem ser reconferidos antes da execução. Uma eventual indisponibilidade não autoriza migração ou repetição paga.

Comparação histórica: primeira tentativa teve custo calculado pelo uso de **US$ 0,24343**, ainda sem conciliação de fatura. Isso não é o preço garantido da próxima tentativa.

## Prova local e preservação

Preparador: `C:/Users/victo/v2g-deploy/backend-duu-jev-tentativa-qa/scripts/preparar_proxima_proposta_duu_qa.py`. Rodou sem rede, provedor pago ou banco, usando o construtor real corrigido `pedido_visual`.

Conferidos: dois materiais pelos hashes, um formato, quatro textos exatos, ausência da nota antiga/IDs de auditoria no prompt, cálculo Decimal e preservação dos hashes de manifesto, pedido e PNG anteriores. O módulo de cliente pago não foi importado. Nenhum teste integral foi repetido sem mudança de produto.

Arquivos novos em `C:/Users/victo/v2g-deploy/backend-duu-jev-tentativa-qa/docs/qa/duu-proxima-proposta-caua-19-11/`: `proposta.json`, `prompt-proposto.txt`, `custo.json`, `conferencia-local.json`. São proposta e auditoria local; não pedido executável, aprovação humana ou nova tentativa registrada.

Fonte da decisão do Cauã: checkpoint `n26-gerador-texto-visivel-publicado-qa-19-11.md`, revisão `6778eaf4-51a8-43db-9985-743498fdbc59`, estado `changes_requested`, decisão de 19/11 às 13:53:22 de Brasília. Nenhum novo contato ou alteração dessa revisão neste preparo.

## Próxima ação

**Victor:** revisar direção, textos e teto. **Central, após autorização própria:** reconferir contexto/materiais/modelo e preparar um registro novo para uma única tentativa QA, sem reaproveitar autorização/job antigos. Resultado incerto exige reconciliação, nunca retry automático. Conferência visual e revisão legítima do Cauã continuam necessárias após uma eventual geração. Produção e anúncios fora deste bloco.
