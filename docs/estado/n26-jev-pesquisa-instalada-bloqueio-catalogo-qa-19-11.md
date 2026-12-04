# Jev instalado na QA; ativação pendente do catálogo — 19/11/2026

## Estado atual

O serviço separado `ia/jev-pesquisa-qa` foi criado, recebeu o pacote revisado por upload, foi construído e está executando em modo passivo. A pesquisa automática está explicitamente **OFF**. Não marcar este bloco como ativação concluída.

Somente esse novo serviço foi alterado. Backend QA foi consultado, sem salvar ambiente ou publicar código. Backend produtivo, WebApp, gerador de imagens, n8n, Meta, cobrança e banco compartilhado não foram modificados.

## Evidência desta execução

- Pacote: `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/jev-instalacao-qa-19-11/jev-pesquisa-qa.tar.gz`.
- SHA-256: `d4b5f1d57eee5f924f5d45d10d3f53ea742b21c8a98901a6c3906ca89130a72d`.
- Upload exclusivamente de Dockerfile, fontes do pesquisador, núcleo Jev reutilizado e manifestos de dependências. Sem credenciais, `.env`, SQLite, testes, documentos privados ou node_modules no arquivo.
- Volume exclusivo `jev-pesquisa-qa-data` em `/data`, criado no novo serviço. A entrada verificou montagem real, identidade e escrita, emitindo `volume_conferido`.
- Identidade observada no log antes e depois do reinício: `e4718b48-9603-41f9-8505-40512c208b0b`. Persistência conferida visualmente pelo painel. Sem inspeção do host ou console remoto.
- Prova de volume executada sem credencial Jev: após conferir o volume, o processo estacionou por configuração incompleta. Não abriu navegador, não fez pesquisa nem reiniciou pesquisa automaticamente.
- Ao terminar, `V2G_JEV_WORKER_ENABLED=false` foi salvo e implantado. Log final observado: `aguardando_configuracao`, `pesquisaAtiva:false`, `geracaoImagem:false`.
- 26 testes do worker passaram nesta revisão, incluindo três novos testes da entrada passiva, origem QA, gatilho simulado, fila persistente e deduplicação. Prova local Docker sem rede ficou `running` com zero reinícios; contêiner próprio de ensaio foi parado e removido depois.
- Nenhuma nova chamada TypeSafe ou OpenAI nesta instalação. Não repetir a coleta Linux real já encerrada como se fosse um novo avanço.

## Catálogo: bloqueio concreto

O painel confirmou o endereço do serviço `backend-qa`: `https://ia-backend-qa.5hue9s.easypanel.host`.

1. Credencial local anteriormente disponível: GET `/nichos` retornou 401; não foi tratada como credencial QA válida.
2. Credencial existente do backend QA foi localizada privadamente, sem imprimir/copiar valores para artefatos. GET autenticado `/nichos` retornou **403**, corpo `{"detail":"Ambiente QA restrito ao ensaio de leitura."}`. O token foi descartado da variável temporária; não foi salvo no novo serviço.
3. Fonte local conferida: `backend_v2g/src/api/qa_leitura.py` permite rotas públicas e leituras consolidadas/anúncios, mas não `/nichos`. Não desabilitar `V2G_BACKEND_QA_READ_ONLY` para contornar isso.

Não há baseline remoto de nichos nem disparo remoto comprovado. O novo serviço foi deixado passivo para evitar consultas repetidas ao mesmo bloqueio. Não utilizar arquivo local ou catálogo produtivo como substituto silencioso da origem QA.

## Ajuste pronto para revisão; NÃO aplicado

Em `webapp-criativos-qa/docs/qa/jev-instalacao-qa-19-11/`:

- `backend-catalogo-qa-proposta.patch`: acrescenta somente GET exato `/nichos` à cerca de leitura QA; não o torna público no middleware de autenticação.
- `backend-catalogo-qa-proposta-testes.json`: 10 casos locais aprovados. GET autenticado permitido; sem token 401; POST/PUT/DELETE, subrotas, barra final e rotas operacionais continuam bloqueados. `/saude` preservada.
- O gerador do patch verificou que o arquivo original do backend permaneceu idêntico. Este teste isolado não comprova o backend publicado nem os dados reais do catálogo.

Foi solicitada aprovação específica para publicar também esse ajuste do `backend-qa`, pois a autorização corrente abrange instalar/ativar o serviço separado de pesquisa. Nenhum ajuste no backend foi aplicado por consequência desta preparação.

## Próxima ação e responsável

**Victor:** decidir sobre a publicação adicional do ajuste de leitura no backend QA.

**Central, após essa decisão:** conferir origem exata do pacote backend QA em uso e preservar alterações alheias; instalar somente a leitura autenticada `/nichos`, conferir 200 e catálogo real, preparar privadamente as credenciais existentes no pesquisador e ativar o observador. Primeira leitura deve criar baseline sem pesquisar todos os nichos antigos. Em seguida, provar um evento técnico novo e o replay sem duplicação; distinguir ensaio controlado de alteração real do catálogo. Não criar cliente/nicho fictício no banco compartilhado e não gerar imagens.

Integração do resultado ao contexto versionado do gerador continua em etapa posterior. Percentual >=80% é pertinência da classificação, não prova de desempenho comercial do anúncio.
