# Jev existente reaproveitado: bebidas e nova proposta Dúú, QA local

18/11/2026 · Central. Escopo autorizado: usar o Jev existente para pesquisar referências públicas de bebidas na Biblioteca Meta, filtrar confiança >=80%, cruzar com Dúú e apresentar proposta antes de gerar. Sem geração paga, anúncios ou produção.

## Resultado verificável

- Estrutura encontrada, sem recriar provedor: lib/jev/lote-referencias.ts e triagem-referencias.ts; scripts/classificar-biblioteca-jev.mjs e relatorio-biblioteca-jev.mjs no WebApp principal; scripts/meta_ad_library/collect.mjs e parse-card.mjs no backend.
- Consulta atual ao n8n confirmou workflow 3kfUlXxPnKRDMB60, V2G | 06 | Jev e contexto - piloto seguro, ativo=false, manual, sem gatilho por nicho. Restrição anterior: serviço de barbearia. Nenhuma alteração no n8n.
- Biblioteca pública via CUA, Brasil, anúncios ativos, Imagens e memes, busca distribuidora de bebidas. 19 anúncios estáticos com IDs únicos, datas e resumo público. Busca anterior chope de vinho: sem resultados. Amostra parcial; os ~920 resultados da interface não foram todos coletados.
- Uma chamada real do Jev respondeu como jev-1.14.0: 19 classificados, 5 candidatos de bebida_revenda com confiança >=0,8, 8 abaixo do corte, 6 fora do recorte. 8.217 tokens entrada, 1.138 saída. Confiança de pertinência por texto, não avaliação de performance ou qualidade visual.
- Candidatos: Mansão Maromba 1676763013820339 (99%), Rio Coura 672417269265548 (95%), Lippaus 860596879701223 (93%), SJM 897863033270045 (91%), Precito 1742636710253033 (88%). Ver links e datas na proposta.
- Inspeção visual direta das referências principais Mansão Maromba, Lippaus e Rio Coura; SJM também aberta como complemento. Não foi feita classificação visual por API nem envio de imagens de terceiros ao Jev.
- Consumo estimado do classificador pela tarifa oficial US$0,042/M tokens de entrada: US$0,000345114. Saída gratuita segundo a fonte. Não é fatura/saldo conciliado. Nenhuma geração de imagem foi executada.

## Proposta apresentada para revisão

Produto no balcão: garrafa e copo do Dúú em primeiro plano, iluminação lateral, textura/condensação e fundo discreto com profundidade. Logo atual e paleta confirmada. A imagem final será via ChatGPT/OpenAI, não HTML. Texto mantido: Tenha Dúú Gomes no seu estabelecimento / Chope de vinho para bares e pontos de venda / Peça condições para revenda / Beba com moderação. Sem preço, quantidade de fardo, entrega ou garantia inventados.

Cruzamento: referências B2B indicam público explícito, produto físico protagonista e contato para revenda; contexto do Dúú fornece marca, embalagens, oferta e estado do RJ. Não copiar marcas/imagens/promessas de terceiros. Os materiais próprios existentes continuam intactos. A prévia HTML anterior não era arte gerada e não deve ser apresentada como uma. A autorização anterior de imagem foi interrompida pela revisão solicitada por Victor; não foi retomada.

## Código preparado somente na candidata QA

Pasta C:/Users/victo/v2g-deploy/webapp-criativos-qa:

- lib/jev/lote-referencias.ts: transporte e validação existentes reutilizados; perfil genérico explícito, padrão legado de barbearia preservado; versão efetiva do modelo registrada se retornada.
- lib/jev/pesquisa-nicho.ts: perfil bebidas/revenda; validação de datas/IDs/mídia; seleção >=0,8 somente na classe alvo. Até 40 anúncios e lotes de 20.
- scripts/pesquisar-nicho-jev.mjs: perfil configurável, padrão sem rede, execução explícita, cache por hash da coleta/perfil/versão/alvo/corte/pedido. Trava exclusiva; envio reservado antes da rede; falha sem resposta não é reenviada automaticamente. Chave carregada privadamente do arquivo de ambiente já existente, sem revelar ou copiar valores.
- scripts/conferir-pesquisa-nicho-jev.mjs: seis testes de fronteiras, proveniência, isolamento de perfis e falha sem retry. Conferidor legado reaproveitado da pasta principal.

Provas locais: seis testes passaram; conferidor legado de lotes passou; pnpm typecheck passou. Segunda execução da pesquisa reutilizou cache completo e informou chamadasNestaExecucao=0. Não repetiu custo.

## Limites e próxima ação

A rotina reutilizável está local e testada; NÃO há ainda pesquisa automática por novo cadastro funcionando na QA publicada. Faltam gatilho por nicho confirmado, coleta recorrente admissível, catálogo persistente/revalidação e passagem das referências abstratas para o contexto versionado do gerador. O workflow n8n não foi ativado. O contexto V3 previamente instalado ainda contém somente materiais próprios; não foi descrito como se já consumisse este catálogo.

Próximo responsável: Victor revisa a direção visual e o texto em PROPOSTA-DUU.md. Central prepara o contexto executável e orçamento revistos, integrando pesquisa por nicho na QA antes da futura tentativa autorizada. Cauã deve revisar a imagem real na sessão legítima; a Piligrin recebe o retorno. O orçamento anterior US$0,53 não foi automaticamente revalidado para novo contexto. Sem executar geração neste bloco.

## Evidências e preservação

Pacote: C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/jev-bebidas-duu-18-11:

- PROPOSTA-DUU.md: nova direção, cinco links e limites.
- coleta.json e coleta.jev-nicho.json: observações e classificações reais, cache e uso.
- estrutura-existente.json: metadados mínimos do workflow inativo, sem credenciais.
- manifesto-codigo.json: hashes dos cinco arquivos do pacote local.

Fontes atuais do Jev: https://docs.typesafe.ai/models e https://help.typesafe.ai/articles/5187202169-how-much-does-jev-cost. Nenhum segredo, imagem privada ou dado de cliente foi transmitido ao classificador; somente texto dos anúncios públicos. Nenhuma escrita de banco, migração, commit/push, deploy, alteração de ambiente/credenciais, anúncio, verba ou produção.

Plano de novembro: Visão geral C10:D10/F10:G10 e Novembro — execução H11:L12 atualizados preservando valores anteriores em notas. H12 Em andamento preservado; H11 passou de Planejado a Em andamento porque existe pesquisa real, mas a integração por nicho ainda não fechou. Não há conclusão fictícia de N26-10/N26-11.


Conferência final da planilha: a leitura inicial omitiu o campo note da máscara e a primeira escrita substituiu temporariamente notas históricas. O erro foi identificado na releitura; oito notas foram reconstruídas exatamente a partir da atualização anterior completa e a linha de referências foi recuperada da última leitura com notas do histórico desta conversa. Treze alvos foram relidos com note explícito e comparados integralmente, junto dos valores atuais; H12 Em andamento mantido. Sem restaurar a planilha inteira ou reverter alterações alheias. Evidência: conferencia.json; notas-anteriores-recuperadas.json registra somente a linha de referências.
