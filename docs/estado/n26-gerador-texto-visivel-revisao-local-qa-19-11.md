# Gerador sem nota interna — revisão local QA — 19/11/2026

## Entrega

Correção implementada e testada apenas na candidata `C:/Users/victo/v2g-deploy/backend-duu-jev-tentativa-qa`, pronta para revisão e **não publicada**. Nenhuma nova imagem paga, escrita no banco remoto, migração ou mudança de produção. Histórico, arte anterior, recibo e autorização de custo preservados.

O construtor do caminho Dúú/v3 concatenava documentos mistos central/nicho e payload comercial. Agora o manifesto pode guardar `briefing_renderizacao`, com **textos visíveis exatos**, **direção visual** e **referências abstratas** em campos distintos. Só esse recorte é enviado ao modelo; notas, origem, IDs, hashes, custo e documentos completos permanecem na auditoria. Não foi usado filtro de palavras para limpar o briefing antigo.

Novas tentativas v3 sem contrato explícito são recusadas antes de gravar job ou marcar início do provedor. Snapshots anteriores seguem carregáveis para consulta e recuperação; não se altera a autorização histórica para permitir outra tentativa. Caminhos legados v1/v2 permanecem compatíveis; não se afirma que esta mudança foi aplicada a todos os caminhos legados ou publicada.

## Código e provas

- Contrato e montagem: `backend-duu-jev-tentativa-qa/src/imagem/geracao_contrato.py:122` e `:308`.
- Campo coberto pela aprovação existente: `src/imagem/geracao_contexto_proprio_v3.py:38` e `:214`.
- Pré-voo antes de job/consumo: `src/imagem/geracao_jobs.py:126` e `src/api/geracao_dispatcher_real.py:44`, `:113`.
- Teste reproduz a nota do PNG anterior, verifica sua ausência na fronteira HTTP interceptada, mantém copy e dois materiais, impede fallback dos documentos mistos e confere um POST simulado/n=1. Também cobre alteração de hash, recusas e compatibilidade/histórico.
- Suíte completa: **3265 passed, 9 skipped, 9 warnings**, 204,69 s; Ruff limpo; mypy 184 fontes limpo.

Pacote: `C:/Users/victo/v2g-deploy/backend-duu-jev-tentativa-qa/docs/qa/gerador-texto-visivel-19-11/REVISAO.md`, `revisao.patch`, `pacote-revisao.json`, `briefing-revisao.json`, `prompt-revisao.txt` e `unit-tests.log`. Diff de sete fontes/testes contra `backend-duu-contexto-qa`, incluindo dependência local anterior de `ramo.texto`. Scripts são somente de revisão local; nenhum deles instala/autoriza geração.

**Limite:** validação do contrato, montagem e fronteira HTTP, sem chamar OpenAI real. Não se afirma prova por pixels/OCR de imagem nova. A IA continua exigindo revisão humana da saída.

## Revisão real do Cauã

QA, peça `6778eaf4-51a8-43db-9985-743498fdbc59`, mesmo SHA `55ef864faf75e1f1b6f24521502766770e69ad0e6da640d8694156b4f3771083`. Perfil revisor `45f996e1-5f2b-4bd3-ab19-5e8b19bc5c67`, data `2026-11-19T16:53:22.685Z` (**13:53:22 em Brasília**). Estado **changes_requested**, portanto revisão recebida, não aprovação final.

Nota original: “Retirar referencias no rodapé da arte, tirar fundo da logo para ficar uniforme com a arte e seguir a fonte do criativo campeãp.” Os três pedidos foram registrados. A prévia textual inclui a integração de fundo da logo e o estilo tipográfico da referência como proposta, sem inferir nome de fonte, editar o PNG ou autorizar outra imagem.

## Planilha e próxima ação

Planilha existente: **Visão geral C10,D10,F10,G10** e **Novembro — execução I11:L11** atualizadas e relidas (oito valores/notas). Histórico, formatos, responsável e estado nativo **Em andamento** preservados. Visão geral conferida no render Google; linha de execução conferida pela API, sem alterar layout. Já não consta aguardar uma revisão que o Cauã entregou.

**Central/Victor:** revisar este pacote e a prévia textual. Publicação QA é bloco posterior. Qualquer outra imagem paga exige autorização própria; a tentativa anterior continua única. Ajustes visuais e aceite final ainda não executados neste bloco. Sem novo pedido de resposta ao Cauã ou mensagem repetida.
