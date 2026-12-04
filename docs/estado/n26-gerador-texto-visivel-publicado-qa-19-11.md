# Texto visível do gerador publicado somente QA — 19/11/2026

## Resultado

Autorização nominal de Victor: revisar/publicar a correção só na QA, manter geração paga desligada, nenhuma imagem nova e nenhuma produção. Cumprido no serviço separado **ia/gerador-qa**: versão anterior `6a138a42817d`, versão publicada **28b00337c7f4**. Upload do pacote pelo painel disparou uma implantação automática; saúde HTTPS retornou 200 com a nova versão. Não houve clique adicional em Implantar, commit, push, migração, mudança de ambiente ou credenciais.

As quatro fontes da correção publicada conferem por SHA com o pacote revisado do turno anterior: contrato, loader v3, executor durável e dispatcher. Fontes/arquivos de outros serviços não foram publicados.

**Travas relidas na QA:** `generation_paid_enabled=false`, `write_http_enabled=false`, `worker_enabled=false`. Cliente pago `openai_client.py` não está instalado e não foi importado. O serviço permanece estrutural/SELECT-only e não monta worker ou provedor. A correção não habilita geração selfservice.

## Separação validada no serviço real

GET autenticado `/contextos/{Dúú}/preparacao-imagem` retornou **200**, `private, no-store`, os quatro textos visíveis, direção visual e três referências abstratas. A auditoria é devolvida em objeto separado e não entra no prompt; nota “Referências Jev…” e origem/IDs/hash da pesquisa ficam fora da instrução de imagem. Resposta exata conferida contra o pacote instalado pelo validador de somente leitura `validar_instalacao.py`.

Sem token/inválido: **401**; outro negócio: **404**. POST, PUT, PATCH e DELETE: **405**, antes de qualquer handler de escrita. A resposta declara `aprovado_para_geracao=false`; não altera a autorização anterior nem registra consentimento novo. Snapshot da proposta e materiais anteriores preservados. O cadastro atual e os materiais são reconferidos na consulta válida.

**Limite:** prova do contrato, prompt e HTTP publicado; nenhuma imagem nova, análise de pixels/OCR ou aceite visual foi feito. A imagem anterior continua precisando dos ajustes pedidos por Cauã. O campo da proposta original com revisão pendente é histórico; não foi sobrescrito para forjar uma nova aprovação.

## Dados preservados

SELECTs QA antes/depois coincidiram: **1 pedido, 1 job**, artefato `55ef864faf75e1f1b6f24521502766770e69ad0e6da640d8694156b4f3771083`; revisão `6778eaf4-51a8-43db-9985-743498fdbc59` continua `changes_requested`, mesma data `2026-11-19T16:53:22.685Z`. Nenhuma geração paga, cobrança, anúncio ou alteração de verba. Nenhuma escrita remota de dados neste bloco.

## Revisão, testes e retorno

- **40 testes** do pacote: 17 de HTTP/preparação isolados e 23 de drivers legados, mais 18 subtestes. O harness legado usa montagem completa apenas para fixtures; a prova Linux isolada confirma as dependências reais do pacote.
- Ruff limpo e mypy dos três módulos novos/alterados do serviço limpo. As quatro fontes de core são exatamente as já cobertas pela suíte anterior de 3265 testes (nove ignorados), sem repetir essa suíte sem mudança.
- Build Linux aprovado; importação e HTTP ASGI testados no contêiner com rede desligada/read-only. GET200, 401/404/405 e ausência do provedor pago conferidos.
- Retorno privado: pacote selado anterior copiado em `C:/Users/victo/.codex/private-backups/v2g/releases/gerador-texto-visivel-qa-20261119/`, SHA `144b769ec17c6599fb55eb0755d0f1198fa683819bfe9ad38a91a1b91e830bb8`. Extração e comparação de todos os bytes com a fonte selada conferidas. Isso é retorno de **código conhecido**, não backup de banco, credenciais, volume ou snapshot integral da imagem que estava rodando. A versão inicial foi reconferida por HTTPS; não se afirma comparação integral dos arquivos antigos do contêiner.
- Pacote novo: 31 arquivos, SHA `4498ca89d2c3a68b7836e75a20035840ffe03cfc825ccd561c4cf1fa0780567d`.

Artefatos: `C:/Users/victo/v2g-deploy/backend-duu-jev-tentativa-qa/docs/qa/gerador-texto-publicado-19-11/`: `manifesto-publicacao.json`, `checks-pacote.json`, `saude-publicada.json`, `resultado-publicacao.json`, `validacao-autenticada-qa.jpg`, testes, fonte selada e pacote tar.

Código do serviço: `servico/geracao_qa_renderizacao.py` monta somente o recorte explícito; `servico/geracao_qa_estrutura.py` mantém bloqueio HTTP e acrescenta consulta de preparação e atestado dos quatro hashes; `servico/validar_instalacao.py` usa a configuração existente em memória e só faz GETs/recusas, sem mostrar valores privados.

Ocorrências de operação: entrada inicial longa no console foi truncada e resultou em erro sintático, sem prova de execução; essa sessão foi abandonada. Na instância nova a validação usou um comando curto, lido antes de executar, e retornou `QA_TEXTO_VALIDADO` com sucesso. A leitura da aba Implantações incluiu uma URL privada de gatilho na saída da ferramenta; ela não foi copiada para artefatos nem usada, e a navegação voltou à Visão Geral. Nenhuma credencial foi alterada.

## Acompanhamento e próximo passo

Planilha existente atualizada: **Visão geral C10,D10,F10,G10** e **Novembro — execução I11:L11**. Oito células relidas, notas/histórico e formatos preservados; responsável e estado nativo Em andamento mantidos. Visão geral conferida no Google; evidência em `planilha-publicacao-qa.jpg`.

No render da execução, a largura existente cortava os textos longos. I11:L11 foram encurtadas, relidas e mantiveram os detalhes nas notas e no checkpoint, sem alterar larguras/alturas ou os formatos nativos.

Conferência visual final da execução concluída sem sobreposição da nota; imagem `planilha-execucao-qa.jpg`. Relatórios finais de Ruff/mypy separados dos logs de preparação inicial, em `ruff-servico-final.log` e `mypy-servico-final.log`.

**Central/Victor:** revisar a proposta textual dos ajustes de rodapé, fundo da logo e estilo tipográfico pedidos por Cauã. Este bloco de publicação está encerrado. Outra imagem exigirá autorização própria, sem reutilizar a tentativa/custo anteriores. Nenhuma nova solicitação ao Cauã ou publicação de anúncio foi feita.
