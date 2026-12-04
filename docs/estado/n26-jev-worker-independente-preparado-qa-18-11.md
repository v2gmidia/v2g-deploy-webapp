# Jev por novo nicho — pacote independente preparado, não publicado

Data: 18/11/2026. Responsável: Central. Autorização: preparar rotina autônoma por novo nicho, reaproveitar, testar somente QA e mostrar antes de publicar. Sem geração paga ou produção.

## Mudança

Candidata `C:/Users/victo/v2g-deploy/webapp-criativos-qa/tools/jev-worker-qa`. Controlador, classificação, perfil de bebidas e executor existentes reutilizados; leitor público copiado do backend com origem registrada. Novos módulos acrescentam detecção de nichos no catálogo técnico, fila SQLite local, reserva concorrente, consumo de tarefas, navegador anônimo independente e pacote Linux. Não há dependência de sessão CUA, conta pessoal, Codex ou chat recorrente.

Fonte verificada: backend `src/knowledge/loader.py` descobre os arquivos de nicho; `GET /nichos`, `src/api/rotas.py:4395`, entrega o catálogo confirmado. No WebApp, onboarding `actions.ts:270` distingue atividade livre do identificador técnico. Por isso não foi colocado um gatilho de gasto em cada digitação do cliente. A rotina proposta observa novos identificadores do catálogo QA, com baseline inicial sem gasto e uma tarefa durável por nicho. Clientes do mesmo nicho reutilizam uma pesquisa concluída ainda válida.

Detalhes e desenho: `tools/jev-worker-qa/README.md`, na candidata. Sem alteração do backend, do Supabase, da Meta, do n8n ou dos ambientes publicados.

## Prova

- Serviço: 14 testes locais aprovados, incluindo navegador real com fonte/provedor simulados, percurso completo sem cache, reinício sem duplicação e persistência recusando sucesso sem prova.
- Regressão: 16 testes do controlador/perfil aprovados; TypeScript aprovado.
- Integração externa: último processo independente abriu a Biblioteca pública sem sessão humana; Jev escolheu busca/filtros, classificou dez anúncios e conferiu uma fonte. Fonte Elsuko, ID 1794269468364662, 97% de pertinência, início exibido 20/10/2026. Nenhuma afirmação de desempenho ou análise visual da imagem.
- Último ensaio: 16 chamadas, 19.753 tokens de entrada, 20,481 s no controlador /22,663 s no serviço; US$ 0,000829626 estimados. Total dos ensaios deste bloco: 26 chamadas, 28.812 tokens, US$ 0,001210104 estimados. Tarifa oficial TypeSafe 0,042/milhão, saída gratuita. Sem conciliação da fatura e sem incluir infraestrutura/Codex/câmbio/impostos.
- Objetivo de três fontes NÃO atingido no ensaio externo; estado interrompido/bloqueado, não apto para proposta. O evento duplicado não fez nova chamada. Nenhuma pesquisa em loop foi deixada ativa.

Os ensaios iniciais revelaram defeitos de prontidão da interface e espera por carregamento; registros preservados. A prova final já usa espera pelo carregamento e ainda não é aceite de três fontes. O manifesto do pacote corresponde ao código final, não reconstitui retrospectivamente a versão de cada ensaio inicial.

Build Linux local iniciado; motor Docker deixou de responder antes da conferência da imagem. Sem veredito do contêiner; testes e navegador independente executados em Windows. Nenhuma imagem de contêiner publicada.

Evidências: candidata `docs/qa/jev-worker-independente-18-11/`, com `prova-real` a `prova-real-5`; o último é `prova-real-5/resultado.json`. Evento de catálogo simulado localmente; nenhuma identidade, cliente ou nicho foi criado em banco remoto. A prova anterior de três fontes com CUA/cache está preservada e não foi misturada com esta.

## Limite e próxima ação

Preparação concluída e apresentada; automação remota ainda NÃO instalada/ativada. Bloqueio verificável: falta demonstrar três fontes na coleta independente. Central deve fechar a robustez da coleta e, após revisão de Victor em novo bloco, conferir origem QA/volume privado e instalar somente o serviço de pesquisa QA. Depois provar evento real do catálogo e integração ao contexto versionado. O pacote já separa resultado parcial, bloqueado, vencido e concluído; não transforma ausência de prova em sucesso.

Não houve commit, push, merge, deploy, migração, geração de imagem, cobrança, envio, anúncio ou mudança em produção neste bloco. Nenhuma permissão ou credencial foi alterada.
