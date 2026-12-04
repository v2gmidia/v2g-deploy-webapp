# Supergestor — automações Meta e Google | direção de Victor em 25/11/2026

## Responsabilidade e limite do novo chat

Esta frente constrói e testa as automações. **Cauã fica 100% focado no App Review**; não lhe delegar desenvolvimento, coleta manual recorrente ou novas cobranças de status. A conferência humana dos primeiros relatórios fica para o piloto, respeitando essa prioridade. Victor decide destinatários, canais e regras antes de qualquer envio automático.

Trabalhar localmente para QA, preservar dados/código alheios e apresentar antes de publicação. Não aplicar migração, fazer commit/push/merge/deploy, alterar credencial/permissão, publicar/alterar anúncio ou verba, ligar cobrança/envio ou tocar produção sem nova autorização específica. Não criar automação agendada da conversa por consequência deste handoff.

## Direção aprovada

### 1. Relatórios semanais e mensais — prioridade inicial

Um gerador e contrato comum, com dois adaptadores de leitura: **Meta e Google**. Segunda-feira prepara segunda–domingo anteriores. Dia 1 prepara mês civil anterior. Coincidência gera dois rascunhos, identificados como semanal e mensal, sem duplicar entrega. Nenhum envio automático nesta fase.

Nome, período, conta, canal, investimento, métricas, custos médios e comparação seguem regras determinísticas. Especificar unidade, denominador, fórmula, moeda, fuso e períodos de comparação equivalentes por canal. Zero não é ausência; divisão por zero e anterior indisponível ficam explícitos. Não somar campanhas com conjuntos/anúncios. Não somar alcance único de campanhas como alcance deduplicado da conta. Não somar métricas não equivalentes entre canais.

A IA só escreve a leitura rápida sobre fatos numéricos já conferidos. Não inventa resultado, causa ou recomendação. Primeiro usar leitura determinística e preparar eventual fronteira IA com teste; nenhuma chamada paga autorizada por consequência. Cada rascunho registra origem, coleta, campos ausentes e limites. Não usar porcentagem de crescimento quando a base não sustenta o cálculo.

Piloto Meta: **Dúú Gomes**. Depois, Google em conta real autorizada, identificada por ID. Fleetlink é exemplo de formato, não prova de disponibilidade. O contrato deve contemplar Google desde o primeiro bloco; mapear o adaptador e a prova de acesso agora, sem adiar indefinidamente a segunda integração.

### 2. Diferença entre fontes

Meta: conferir definição de conversas, incorporar alcance só com fonte confiável no nível correto e validar uma semana e um mês completos. Conversas não são pessoas únicas/vendas nem exclusivamente WhatsApp sem prova.

Google: provar acesso/coleta de conta real, ligar leitura autorizada à Mesa, conferir período/moeda/fuso/conversões. Identificar ações de conversão e seus nomes para WhatsApp, formulário ou outros; não tratar conversões diferentes como a mesma métrica Meta.

### 3. Saldo e risco — depois da fonte comprovada

Identificar pré-pagamento por conta e fonte do saldo efetivamente disponível. Limite/orçamento/valor em aberto não substituem saldo. Só depois alertas internos de 30%, 10% e esgotamento, com leitura registrada e deduplicação. Mostrar primeiro na Mesa. Victor define a referência de 100% quando houver recarga. Não prometer percentuais externos antes disso.

### 4. Pequenas automações posteriores

- Aviso interno de coleta falha/incompleta.
- Sinal de interrupção distinguindo pausa, saldo e falha de leitura; não concluir causa sem fonte.
- Registro junto ao relatório: cliente, período, problema, ação e próximo responsável.
- Envio automático somente depois de destinatário/canal/condições decididos e fluxo de saída comprovado. WhatsApp de saída hoje não está comprovado para esse uso.

## Sequência de aceite

1. Contrato comum e modelo do relatório, com testes determinísticos de calendários, comparação e ausência.
2. Meta Dúú: rascunho semanal e mensal com comparação, proveniência e ausentes explícitos.
3. Conferência de piloto em dois períodos, sem atribuir a Cauã ações da Central. Respeitar seu foco App Review.
4. Google: evidência de conta autorizada real e inclusão no mesmo contrato, com resultados nomeados corretamente.
5. Fonte de saldo e alertas internos.
6. Decisão de Victor sobre entrega automática e ativação própria posterior.

## Base existente e arquivos de retomada

Ler `AGENTS.md`, `docs/decisoes.md`, `docs/estado/indice.md` e `docs/mesa-gestor-contrato-leitura.md`.

O pacote atual de rotina/rascunho mensal foi preparado localmente em `C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11`. Documentos: `docs/qa/rotina-resumo-gestor-25-11/PACOTE-PARA-REVISAO.md`, `MANIFESTO.json`, `ROTINA-OPERACIONAL.md`; checkpoint `docs/estado/n26-rotina-resumo-gestor-pacote-local-qa-25-11.md`. A Central publica e valida esse pacote no turno atual: **não executar uma segunda publicação nem editar essa candidata em paralelo**. Conferir checkpoint posterior antes de reutilizar.

Esse rascunho manual é só Meta, começa no dia 1, não compara períodos, não agenda e não persiste relatórios. Tem 16 testes e trava no projeto/banco/domínio QA. É base reutilizável, **não** as novas automações pedidas acima. Não o rebatizar como gerador semanal+mensal pronto.

Leitura atual: `lib/backend/anuncios-do-negocio.ts`, `lib/inicio/resumo-meta.ts`, `lib/anuncios/conversas-meta.ts`, `components/gestor/leitura/LeituraDaConta.tsx`. A fonte passa pelo backend; sessão humana autoriza o negócio, credencial servidor Meta faz a coleta. Não expor tokens nem transformar papel global de operador em permissão para agência.

Backend principal para inspeção: `C:/Users/victo/OneDrive/Documentos/GitHub/backend_v2g`. Há candidatas QA separadas. Confirmar código/contrato atuais antes de editar; não presumir branch ou integração Google ativa. Produção `app.v2gmidia.com.br` é fora do escopo; QA é `v2g-webapp-qa.vercel.app`, Supabase `zskpijnqgkqwxksqmzmf` e projeto Vercel `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`.

## Primeira entrega esperada do novo chat

Mapear o que existe nos dois canais, apontar lacunas com arquivo/linha e preparar **um primeiro pacote local testado** do contrato comum, modelo e calendário/idempotência de rascunhos. Usar pasta própria para não colidir com a publicação da Central. Nenhum scheduler remoto ou envio nesta entrega. Fonte Google real desconhecida fica pendente identificada, não preenchida com dados fictícios. Registrar responsável/próxima prova e parar com resultado revisável, evitando consultas/testes repetidos sem mudança.

## Atualização da Central após a abertura do chat

O pacote manual foi publicado **somente na QA** em `dpl_F4T6VGbfcYLYSJSBb2osbu3jsqMi`, READY, com 700 arquivos e a nova flag QA ligada. Rotina conferida por sessão real do operador, mas a conta autenticada não tem o Dúú atribuído; o caminho positivo do resumo real segue pendente e o bloqueio funcionou. Não corrigir isso forjando sessão ou ampliando autorização. Checkpoint atual: `docs/estado/n26-rotina-resumo-publicado-qa-25-11.md`. Cobranças/envios OFF; produção intocada. Não confundir a chave transitória de remount do rascunho manual com a chave de idempotência persistente que o gerador futuro precisará.

## Reforço de Victor: não abandonar o Google

Victor lembrou que já houve coleta Google e perguntou o que automatizar. Auditoria local de 25/11 confirmou que **não se começa do zero**: `backend_v2g/src/metricas/google.py:161` lê fuso e `:192` coleta dias por conta/campanha com impressões, cliques, custo, conversões e moeda. O comentário em `:236` preserva registro histórico de moedas FleetLink/Byond em 09/09; isso não prova a configuração dessas contas hoje. `src/google/ads.py:598` possui leitura Search com janela/filtro próprios, inadequada como inventário completo do período do relatório.

A rota de histórico `src/api/google_leitura.py:1` não chama a API externa, e `src/metricas/leitura_google.py:56` declara `historico_backend`, origem não verificada, sem consulta externa e fuso nulo. **Coletor existente, histórico acessível e integração corrente da Mesa são provas diferentes.** Reutilizar o coletor e a verificação de acesso, preservando o isolamento por negócio/customer; não concluir que todo o Google inexiste por causa do limite daquela rota.

Primeira prova Google a preparar: escolher um customer de anúncios realmente autorizado (MCC não substitui o customer), conferir vínculo ao negócio/gestor e recolher um período encerrado com moeda/fuso/coleta/ações de conversão; comparar com a interface Google e só então alimentar Mesa/relatório. Não executar o orquestrador de coleta/gravação ao abrir uma tela. Não ligar mutações, jobs ou permissões por consequência do diagnóstico.

Automações priorizadas: coleta de leitura com proveniência; rascunhos semanais/mensais; comparação determinística e custos médios; conversões separadas por ação; fila interna de falhas/dados ausentes/interrupção sem causa presumida; registro operacional. Termos de pesquisa/palavras-chave podem compor um bloco posterior, sujeitos à disponibilidade e cobertura da API. Saldo real e envio automático permanecem etapas separadas conforme a direção acima.

## Recorte posterior de Victor para a prova Google

Victor autorizou reaproveitar o coletor e conferir uma conta real já autorizada, **começando pela Fleetlink se houver acesso**, validar números somente na QA e preparar ligação com Mesa/relatórios. Sem anúncios ou verba. Pediu expressamente evitar trabalho duplicado com este chat: esta frente permanece dona de Google e relatórios; a Central não iniciou uma segunda implementação/coleta e mantém o fechamento de novembro e a proposta de dezembro.

O pacote local desta frente já foi conferido pela Central por leitura de `MANIFESTO.json` e `AUDITORIA-E-PROXIMAS-PROVAS.md`: 30 testes relatados, demonstração fictícia e nenhuma coleta real Meta/Google, integração WebApp ou persistência durável. Não repetir a suíte por consequência desta coordenação. A próxima prova real precisa registrar os IDs/autorização da conta escolhida; o nome Fleetlink não substitui o vínculo. Não criar ou ampliar acesso por consequência do recorte de leitura. Cobranças/envios/produção continuam fora.

## App Review separado desta frente

Em 25/11 Victor determinou que o App Review e acompanhamento da resposta de Cauã fossem integralmente para o chat **Supergestor Cauã** (`01a1a829-f485-7dc2-a034-b7ffe3f0fa5a`). Encaminhamento entregue; esse chat iniciou mapeamento somente leitura da credencial e proposta de homologação dedicada. Não duplicar aqui a investigação OAuth/System User ou preparação do acesso do revisor. Esta frente mantém Google/Fleetlink e automações. Checkpoint: `docs/estado/n26-fechamento-dezembro-e-app-review-delegado-25-11.md`.
