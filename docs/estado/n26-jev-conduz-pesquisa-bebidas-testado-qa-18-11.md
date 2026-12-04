# Jev conduziu a pesquisa de bebidas — prova local QA concluída

18/11/2026 · Central. Autorização: implementar e testar na QA, reaproveitar estrutura, medir custo/tempo, sem geração paga de imagem, anúncio ou produção.

## Resultado

Execução real `43b952b0-df56-4344-b813-f39d1acc651d`: Jev escolheu a consulta entre quatro termos candidatos, habilitou a categoria pública, aplicou filtros de imagens, leu 19 anúncios e escolheu fontes a abrir/conferir. Três anunciantes distintos tiveram ID, data, ativo e existência de imagem conferidos. Encerrou por objetivo verificado independentemente da resposta de conclusão do modelo.

- 25 decisões reais, todas confrontadas com as respostas e ações oferecidas.
- 67,491s do primeiro pedido ao encerramento, incluindo navegador, rede e orquestração entre blocos; 5,151s somados de provedor.
- 28.351 tokens de entrada e consumo estimado US$0,001190742 no ensaio final.
- 19 classificações reaproveitadas por conteúdo/perfil; cinco candidatos >=80%. Não houve nova cobrança de classificação desses anúncios.
- Fontes conferidas neste percurso: SJM `897863033270045` (91%), Precito `1742636710253033` (88%), Rio Coura `672417269265548` (95%). Lippaus foi aberta, mas voltou sem conferência concluída; Mansão Maromba permaneceu candidata classificada. Não declarar cinco fontes verificadas por este ensaio.

Dois ensaios anteriores interrompidos foram preservados. Corrigidos observação do controle radio real da categoria, transporte sem trocar foco por WebMCP e leitura do envelope da resposta. Total deste bloco: 29 chamadas, 31.485 tokens de entrada, consumo estimado US$0,001322370. A classificação histórica estimada US$0,000345114 é separada.

Tarifa atual verificada: https://docs.typesafe.ai/models (US$0,042 por milhão de tokens de entrada, saída gratuita). Valores calculados sobre uso retornado, sem conciliar fatura/saldo, sem custos de Codex/infraestrutura/câmbio/tributos. Não há comparação medida com custo ou duração da coleta manual anterior.

## Implementação e prova

Somente em `C:/Users/victo/v2g-deploy/webapp-criativos-qa`:

- `lib/jev/transporte.ts`: transporte existente reaproveitado, sem retry automático ou registro de chave.
- `lib/jev/lote-referencias.ts`: usa o transporte compartilhado; perfil legado preservado.
- `lib/jev/pesquisador-qa.mjs`: controlador de decisões do Jev, projeção de contexto público, catálogo/cache, validação de fonte e conclusão. Somente pesquisa pública; limites32 decisões/20 anúncios/2 consultas e parada por repetição.
- `lib/jev/executor-cua.mjs`: adaptador equivalente ao usado na prova CUA, estado persistido em objeto, comandos e URLs restritos. Não instala/executa Playwright externo. Navegação foi executada pelo CUA a partir das escolhas do Jev, em blocos limitados; nenhuma escolha de pesquisa feita pela Central durante o ensaio final.
- `scripts/jev-pesquisa-qa-servidor.mjs`: ponte temporária somente127.0.0.1:3058, exige --execute, credencial existente carregada somente no processo. WebMCP no navegador interno comunica decisões sem desfocar a Meta no Chrome. Servidor encerrado ao concluir; nenhuma recorrência ativa.
- `scripts/conferir-pesquisador-jev-qa.mjs`: testes do protocolo, origem, ausência de ação financeira, falhas, controle radio, caminho completo sem cache, fonte divergente e executor.

16 testes offline passaram (incluindo a suíte anterior de nichos), conferidor legado de lotes e pnpm typecheck aprovados. Percurso sem cache foi simulado com dados sintéticos; o percurso real final reutilizou as19 classificações. Não foi executado teste real sem cache nem avaliação visual de imagens por API.

## Evidências

Pasta `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/jev-autonomo-bebidas-18-11`:

- `RESULTADO.md`: resultado legível, métricas e fontes.
- `43b952b0-df56-4344-b813-f39d1acc651d/execucao.json` e `resumo.json`: observações, pedidos/respostas e resultado real.
- `auditoria-final.json`: 25 escolhas conferidas e consumo dos três ensaios.
- `catalogo-pesquisa.json`: cinco candidatos e distinção das três fontes conferidas; sem aprovação de criativo ou uso de mídia alheia.
- `manifesto-codigo.json`, `ensaios.json` e diretórios dos dois ensaios interrompidos.

## Limite e próxima ação

Esta prova fechou o Jev conduzindo a pesquisa de bebidas no executor local da QA. Não é publicação QA remota nem execução independente permanente: ainda depende da sessão CUA, dos termos candidatos e do perfil bebidas/revenda. Faltam gatilho por nicho confirmado, executor sem dependência da sessão da Central, catálogo persistente/revalidação e integração com o contexto versionado do gerador. Responsável: Central, em próximo bloco após revisão do resultado.

A proposta visual do Dúú permanece preservada. Nenhuma imagem gerada, anúncio publicado, verba alterada, cobrança/envio, escrita de banco, migração, commit/push, deploy, mudança de credenciais/permissões ou produção neste bloco.


Conferência final: oito células de Visão geral/Novembro atualizadas, valores e notas relidos integralmente e iguais ao esperado, histórico/formatação/estado Em andamento preservados. Manifesto dos sete arquivos de código conferido. Evidência adicional: conferencia-final.json.
