# Pesquisa Jev ativa somente na QA — 19/11/2026

## Resultado

Backend QA publicado na versão **943d86a0d3dd**. Serviço separado `ia/jev-pesquisa-qa` atualizado e ativado com o volume persistente existente. Catálogo real autenticado, baseline e prova isolada de disparo/replay conferidos. Reinício do pesquisador preservou volume e reutilizou a prova sem novas tarefas ou chamadas no ensaio.

Produção não foi consultada ou alterada neste bloco. Sem migração, anúncio, verba, cobrança, envio ou alteração de n8n. Geração paga de imagens permanece desligada.

## Publicação e conferência do backend

O histórico ainda mostrava o último deploy de cinco dias antes. A Central acionou a implantação do código que estava no painel; o build terminou com sucesso em 19/11 às 13:54:15 UTC, mas a saúde continuou em `46d6e600874a`. Isso não foi tratado como publicação da correção.

O arquivo conferido `backend-catalogo-qa.tar.gz` foi então reenviado pela API suportada do seletor de arquivos do Chrome. O build desse pacote terminou em 19/11 às **13:59:17 UTC**. Depois da atualização do contêiner, `/saude` respondeu **943d86a0d3dd**, igual à candidata validada. Não se inferiu a causa do conteúdo anterior do painel.

Prova HTTP autenticada em **14:00:03 UTC**:

| Conferência | Resultado |
|---|---|
| GET `/nichos`, token QA existente | 200, oito itens |
| GET `/nichos`, sem token | 401 |
| GET `/nichos`, token inválido | 401 |
| POST `/nichos`, token QA | 403 |
| GET `/nichos/extra`, token QA | 403 |

Origem fixa `https://ia-backend-qa.5hue9s.easypanel.host`. Catálogo SHA-256 **cb8ef1edf8c432bd33f1c020470cac4050b48746babb774f85a9a861fd2bdcaf**. Os nove documentos contados em `/saude` incluem o fallback genérico, que não integra os oito itens oferecidos. Evidência JSON: `webapp-criativos-qa/docs/qa/jev-instalacao-qa-19-11/catalogo-remoto-validado.json`.

Os mocks pagos do backend continuaram ligados; observador backend desligado e sem migração pendente. O pacote não mudou suas configurações.

## Pesquisador e persistência

- Pacote `jev-pesquisa-qa-ativacao.tar.gz`, hash **4d5028692d00211714ada4036afcfcfb02463e825d1dba77df33e67ac0a540dc**, enviado exclusivamente a `ia/jev-pesquisa-qa`.
- Conexões existentes de TypeSafe e catálogo QA transferidas privadamente, sem imprimir valores, criar credenciais ou salvar segredo em artefato. Helpers efêmeros encerrados e abas temporárias fechadas; kernel de UI descartado ao concluir.
- Configurações: `V2G_JEV_AMBIENTE=qa`, `V2G_JEV_WORKER_ENABLED=true`, `V2G_JEV_DATA_DIR=/data`, `V2G_JEV_PROVA_CATALOGO=true`; URL/origin do catálogo fixos na QA. Sem arquivo local de catálogo ou biblioteca histórica como fallback.
- Volume existente `/data`, identidade **e4718b48-9603-41f9-8505-40512c208b0b**, igual à prova anterior e preservada após reinício do serviço.
- Log real `catalogo_qa_conferido`, oito nichos e hash igual à resposta HTTP conferida. Replay em SQLite separado: item `venda-de-veiculo` reapresentado no snapshot, **uma tarefa, zero novas no replay, zero novas após reabertura, zero chamadas ao provedor**. Catálogo original não alterado.
- Log da fila operacional inicial: `baseline:true`, `novos:[]`, `alterados:[]`, `removidos:[]`. Os nichos antigos não foram disparados em lote.
- Reinício exclusivo do pesquisador: novo `volume_conferido` com a mesma identidade; `catalogo_qa_conferido` com **reutilizada:true** e mesmos contadores. Não houve segundo baseline ou falha nova observada depois desse início.

Evidência visual salva em `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/jev-instalacao-qa-19-11/jev-ativado-qa.jpg`: log de ativação, catálogo e baseline. O log posterior ao reinício foi observado diretamente no navegador e confirmou a reutilização.

## Geração de imagens continua OFF

Leitura de `https://ia-gerador-qa.5hue9s.easypanel.host/saude` retornou 200, versão **339d0a8e5097**, schema e bucket privado válidos. `generation_paid_enabled=false`, `write_http_enabled=false`, `worker_enabled=false`. Contexto Dúú sem pedido/aprovação para execução. Esse serviço não foi alterado.

## Limite da prova e próxima ação

A pesquisa observa o **catálogo técnico** do backend QA a cada dez minutos. A entrada de um novo item canônico cria uma tarefa persistente; reenvio do mesmo snapshot não cria outra. O ensaio remoto de disparo é explicitamente **replay isolado com um nicho existente**: não prova criação real de novo nicho por cliente/onboarding, não modificou a origem e não consumiu a fila operacional. A coleta real independente de bebidas Windows/Linux já estava validada no bloco anterior e não foi repetida para fabricar avanço.

Os oito nichos atuais não incluem bebidas; o briefing livre do Dúú não é automaticamente um evento técnico do catálogo. Para vincular novos nichos operacionais e os resultados ao contexto versionado do gerador, preparar o próximo bloco com esse vínculo explícito. Não ativar geração paga por consequência desta instalação.

Testes prévios continuam válidos: backend 3.104 passaram/10 ignorados, Ruff/mypy, build e oito provas ASGI Linux; pesquisador 28 testes Windows e cinco da entrada/replay Linux. Não foram repetidos sem mudança de runtime nesta publicação.

Responsável pelo próximo bloco: **Central — integrar as referências pesquisadas ao contexto do criativo na QA, com proveniência e revisão antes de gerar**. Nenhuma ação de Victor ficou pendente para concluir esta instalação.
