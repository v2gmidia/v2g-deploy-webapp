# Jev independente — coleta com três fontes e pacote Linux validados

Data de fechamento: 19/11/2026. Responsável: Central. Autorização: fechar coleta independente com três fontes, resolver Linux, testar somente QA e mostrar antes de publicar; geração paga desligada, produção preservada.

## Resultado comprovado

A candidata C:/Users/victo/v2g-deploy/webapp-criativos-qa concluiu pesquisa NOVA tanto em Windows quanto em Linux: 33 anúncios observados,30 classificados,seis candidatos >=80%,três fontes conferidas. Sem cache, biblioteca histórica ou sessão humana.

Prova Linux 03aed2b2-d929-40e6-acd1-649ee126aa47: Elsuko97% (1794269468364662),Casa Lima S.87% (2224229575169489),Moinho Graciema100% (1473274170863178). ID/anunciante/data/situação/imagem/resumo conferidos. Confiança é pertinência de classificação; sem medição de conversões ou avaliação visual da arte.

Windows cbd476ca-cc6e-4aed-b734-542900c131dd: Elsuko97%,Casa Lima S.88%,Elder Nóbrega91% (4488050271462209). Os dois percursos encerraram por objetivo verificado e persistência apta, sem nova chamada no evento duplicado.

Linux:47,085s serviço /44,560s controlador,25 chamadas (23 decisões+2 lotes),43.556 tokens entrada,US$0,001829352 estimados. Windows:40,363s serviço,25 chamadas,mesmo volume de entrada estimado. Bloco completo:198 chamadas respondidas,311.544 tokens,US$0,013084848 estimados, incluindo ensaios interrompidos. Duas recusas locais antes de envio separadas do total pelo diário SQLite; nas primeiras versões apareciam indevidamente como falha do provedor. Tarifa oficial TypeSafe0,042/milhão,saída gratuita,conferida em19/11. Fatura,infraestrutura,Codex,câmbio/impostos não conciliados/incluídos.

## Correções e fontes de código

- Navegação espera resultados e uma NOVA janela de estabilidade a cada ação, sem reutilizar estado anterior: tools/jev-worker-qa/src/navegador.mjs:13,17,29.
- Quatro consultas/40anúncios com pesquisas por produto+revenda, mantendo filtros já observados. Critérios >=80% e mínimo de três preservados: lib/jev/pesquisador-qa.mjs:30,76; fonte e copy são verificadas novamente.
- Copy pública até2.000caracteres, mantendo resumo legado de280: lib/jev/texto-publico.mjs:8; lib/jev/lote-referencias.ts:75.
- Limites por base e tarefa, entrada240.000bytes; recusa local não gera consumo imputado ao Jev: tools/jev-worker-qa/src/fila.mjs:76 e lib/jev/pesquisador-qa.mjs:114.
- Persistência exige três fontes elegíveis de anunciantes distintos antes de disponibilizar proposta: tools/jev-worker-qa/src/fila.mjs:94.
- Biblioteca opcional inválida recusada antes de consumir tarefa: tools/jev-worker-qa/src/executar.mjs:15.

Um ensaio de revalidação do catálogo anterior encontrou IDs indisponíveis. Diagnóstico técnico leu na Meta a mensagem “O anúncio não está na Biblioteca de Anúncios”. Não foi presumida causa (idade, login, remoção ou permissão). Esses IDs não contam como atuais. A rotina registra indisponibilidade e exige nova leitura/classificação; o catálogo antigo NÃO é montado no pacote proposto. A prova positiva final veio de pesquisa nova.

## Linux e testes

39 testes únicos:23 do serviço passaram em Windows e Linux;16 regressões passaram no WebApp;TypeScript aprovado. Fixtures declaradamente sintéticas nos testes offline; rede externa desabilitada no contêiner. Prova de volume entre dois contêineres preservou resultado e não reenviou pesquisa.

Build Linux concluído. Imagem da prova REAL:sha256:c6a935be012f76847b411861d3912f3531e26ebb3589ecfea37d847d030557e8. Imagem FINAL revisável:sha256:4e96137004382a4e0d8415e1ef3b688ad7d81df8225734023995bdcf6b3b03a2. Única diferença posterior à prova real:validação de biblioteca malformada antes da reserva, com teste negativo final. A lógica positiva de coleta não mudou. Imagens locais, usuário jev; nenhum push de imagem.

## Limite, próxima ação e responsável

Bloco local encerrado. Preparado/testado, NÃO publicado na QA remota. Nenhuma sessão, conta, cliente ou nicho real foi criado. Eventos do catálogo nos ensaios eram locais/simulados; Meta e Jev eram reais nas provas positivas. Nenhum observador recorrente ficou ativo.

Victor revisa o pacote; Central, em novo bloco autorizado, instala somente o serviço jev-pesquisa-qa, com volume privado e origem real QA conferidos antes de ativar a pesquisa. Depois provar evento real do catálogo e integrar as referências ao contexto versionado. Geração de imagem/gerador,n8n,bancos compartilhados,produção,anúncios,verba,cobranças/envios permanecem sem alteração.

Evidências: candidata tools/jev-worker-qa/README.md e docs/qa/jev-worker-independente-18-11/{linux-real-19,coleta-produto-revenda,linux-persistencia-simulada}; conferencia-fechamento-19.json,manifesto-fechamento-19.json,testes-linux-19-final.log,testes-windows-19-final.log,regressoes-19-final.log. Checkpoint anterior de18/11 preservado; este encerra as duas pendências ali registradas.
