# Cadastro da agência no servidor — 02/12/2026

## Candidata local

`C:/Users/victo/v2g-deploy/webapp-cadastro-agencia-qa-02-12`, isolada do pacote que atende o QA. A carteira aponta para `/inicio/anunciantes`, que usa a mesma ação para um cliente e para o lote. Foram reaproveitados Mais um cliente, Papa Parse, revisão, ficha e onboarding do WebApp.

A sessão confirmada autoriza uma raiz fictícia com concessão explícita, prazo e limite no QA. A transação grava `businesses` e `agency_advertisers` com o titular e o ID da agência existentes. Repetir a referência e os mesmos dados recupera os IDs já gravados. Validação e falta de vagas interrompem o lote antes de gravar. Uma falha na gravação reverte o lote inteiro. A ficha mantém o documento canônico e o ID de conta em texto. A plataforma e a conta informada entram no briefing para conferência do gestor. Nesta candidata, o cadastro reserva uma vaga por empresa e recebe uma plataforma inicial por ficha.

O botão de salvar a ficha seleciona o anunciante pelo ID e abre o onboarding existente com o nome, a agência, o ramo e os links já informados. O vínculo de gestor continua vindo de `manager_accounts` da raiz. A Mesa consulta o Google pelo código daquela ficha e confirma com o e-mail verificado do titular. Os dados do cadastro fictício ficam no QA da aplicação, sem envio ao backend de cadastro operacional.

Arquivos centrais da candidata:

- `app/(protected)/inicio/anunciantes/page.tsx` e `actions.ts` para carteira, validação, gravação e seleção do anunciante.
- `lib/agencia/cadastro-qa.ts` e `anunciantes-qa.ts` para concessão e leitura autorizada.
- `supabase/migrations/20261202165305_cadastro_agencia_lote_qa.sql` para concessão, limite, transação e atualização da ficha. Antes de aplicar, o arquivo local usava a versão `20261202163315`.
- `scripts/conferir-cadastro-agencia-qa.mjs` para prova repetível em Postgres descartável.

## Prova local

Os quatro testes, a tipagem e o build isolado passaram. O ensaio chamou a rota de cadastro, a ação de salvar a ficha, as ações do onboarding normal e a leitura real da Mesa no código. O Postgres descartável aplicou a política existente de vínculos, a função existente de mesclagem do onboarding e a migração candidata. Auth e a resposta do Google vieram de fixtures.

- Agência A confirmou 20 anunciantes. Recarregar retornou 20, incluindo o CNPJ `00ABC34501DE56` e a conta Google `000001`. A mesma confirmação devolveu os mesmos IDs antes e depois do onboarding concluído.
- Documento inválido, falta de vagas e falha SQL no segundo item deixaram a carteira sem registros parciais. Agência B confirmou uma linha, atingiu sua capacidade e teve outra inclusão negada. A sessão B recebeu negativa ao abrir e gravar a ficha da A. A função de escrita também recusou execução direta com o papel autenticado.
- O onboarding reaproveitou a ficha, gravou as respostas e voltou concluído na releitura. Com um evento sintético às 16h30, a Mesa exibiu o briefing do anunciante certo, a conta `000001`, o site e o total de 1 reunião marcada e 1 a realizar.

## QA hospedado

O alias continuou no deployment `dpl_J2vsBJKyrG5jJvBr2khiowiytdh6`. A leitura do QA confirmou a agência fictícia existente já vinculada ao Cauã, a ausência de uma vaga de cadastro para ela e a ausência da migração nova. O Estúdio Cedro da prova anterior conserva seu ID e a reserva das 9h. O novo fluxo ainda precisa da instalação da migração isolada e da publicação da candidata no QA, com uma concessão explícita que comporte os vínculos existentes e uma nova vaga. A prova hospedada é cadastrar pelo app, recarregar, concluir o onboarding, abrir a página do Cauã e fazer uma reserva com o código novo em um dia com total esperado de 1. A conferência visual da Mesa usa a sessão autorizada do gestor.

### Atualização após autorização do QA em 02/12

- O Supabase de QA registrou a migração `20261202165305_cadastro_agencia_lote_qa` no histórico. O arquivo local foi alinhado a esse número com o mesmo SHA256, `801841D20360F5F3124E904FF3085A8CCE056144EBCDE9EDCA5BBA425C285268`. A função de cadastro ficou executável pelo servidor e negada a `authenticated`.
- A agência **Agência Agenda Cauã — QA FICTÍCIA** recebeu uma vaga livre além da ocupada pelo Cedro. O limite ficou em duas, com validade até **09/12 às 13h53**, horário de Brasília. A flag foi adicionada ao projeto `v2-g/v2g-webapp-qa`, cujo endereço de QA confirmou o deployment `dpl_6gftdzZd8pdDwTejHs8zvfjVXm7b` em estado Ready.
- No Chrome, a sessão da agência cadastrou **Estúdio Horizonte — QA FICTÍCIO** com ID `34b8f660-1fd8-446d-8e7c-9ec8311f0097`. A ficha abriu com Google Ads e o CNPJ de teste em formato canônico. Foram salvas a ficha e as respostas do onboarding. O banco confirmou o vínculo, a conta declarada `000002`, a conclusão e zero vagas livres.
- A conclusão abriu a página de reservas de Cauã Carlos com o código do novo anunciante. O Google confirmou a reserva de **03/12/2026, das 9h às 9h30, horário de Brasília**. Depois de recarregar, o próprio onboarding do Horizonte exibiu **Reunião confirmada — 3 de dezembro de 2026 às 09:00**. O aceite da Mesa e do contador **Hoje** está pendente para a sessão do Cauã em 03/12.
- Na revisão visual, duas respostas reaproveitadas (operador e ramo) contavam para o progresso, com o balão sem texto. A página de conclusão trouxe a indicação genérica de 25 minutos, enquanto o Google confirmou o horário real de 30 minutos.

### Conferência na Mesa do Cauã

Em 02/12 às 22h24, o WhatsApp mostrou como entregue no grupo **🎯 03 | SuperGestores** o pedido para Cauã conferir a Mesa em 03/12. O aceite exige a ficha **Estúdio Horizonte — QA FICTÍCIO** às **9h** e **1 reunião marcada** na seção Hoje. Na conferência do grupo em 02/12, a confirmação do Cauã ainda estava pendente.

### Correções locais e teste de conclusão

- Na candidata isolada, os balões reutilizam o texto salvo quando a ficha não trouxe um texto próprio para o balão. A confirmação da agenda da agência calcula a duração pelo início e pelo fim do evento confirmado do Google. Antes da reserva, a tela da agência não antecipa a duração.
- `node --test scripts/conferir-cadastro-agencia-qa.mjs` passou com sete testes. A prova renderizou os balões de operador e ramo, exibiu reservas de 30 e 45 minutos e usou a ação da Mesa e a migração de conclusão em Postgres descartável. A nova leitura da página mostrou **1 reunião marcada**, **0 a realizar** e **Realizadas hoje (1)** para a ficha certa. Sessões e eventos do Google foram simulados. Tipagem e build local passaram.
- Para a prova hospedada, na sessão do Cauã em 03/12, primeiro registrar a ficha do Horizonte às 9h e o estado inicial de **1 marcada e 1 a realizar**. Em seguida, abrir o briefing, selecionar **Marcar como realizada**, voltar à lista e recarregar. Conferir **1 marcada e 0 a realizar** e o Horizonte em **Realizadas hoje (1)**. O resultado hospedado segue pendente.

### Publicação e conferência do onboarding no QA

- Em 02/12, o projeto `v2-g/v2g-webapp-qa` publicou o deployment `dpl_8YgRNSbUcUXas5dNeVJRid6XqcwK`. A Vercel confirmou o estado Ready e o alias `v2g-webapp-qa.vercel.app` ativo nesse deployment.
- Em Chrome, na sessão da agência, o onboarding do **Estúdio Horizonte — QA FICTÍCIO** mostrou nos balões **Uma agência ou gestor opera para o anunciante** e **Cafeteria**. A conclusão exibiu **Reunião confirmada**, **03/12/2026 às 9h** e **Duração de 30 minutos** para a reserva existente.
- A conferência no grupo **🎯 03 | SuperGestores** em 02/12 ainda encontrou o pedido sem resposta. A prova de horário, total e conclusão na sessão do Cauã em 03/12 continua pendente.

### Retorno do Cauã em 03/12

- Às 11h18, no grupo **🎯 03 | SuperGestores**, Cauã respondeu ao pedido sobre o **Estúdio Horizonte — QA FICTÍCIO**: “Apareceu pra mim, notificou até no meu celular”. A reserva de **03/12 às 9h** está comprovada no Google e no onboarding. A resposta confirma que ele viu a reunião e recebeu a notificação. Ela não especifica o horário na ficha da Mesa nem os contadores.
- A consulta somente leitura ao Supabase de QA, pelo ID fictício `34b8f660-1fd8-446d-8e7c-9ec8311f0097` e pelo vínculo com o gestor, retornou **zero conclusões** gravadas para essa ficha. **1 marcada e 0 a realizar** segue pendente de prova na Mesa.

### Status de acesso na carteira em 03/12

- A candidata local acrescenta Meta e Google Ads a cada linha da carteira de `/inicio`. A consulta usa a sessão da agência e os negócios já autorizados para a carteira. Ela lê os vínculos existentes, sem editar acessos, vagas ou contas.
- Meta mostra **Conta vinculada** quando há conta de anúncios ativa ligada à conexão vigente daquele negócio. O ID declarado, quando há, precisa corresponder à conta exata. O acesso vencido pede reconexão. Google Ads mostra **Aguardando confirmação** quando declarado, até existir uma fonte ligada ao anunciante que prove o acesso. A reserva e a notificação do Google Agenda não preenchem esse vínculo.
- O ensaio local com duas agências comprovou que o ID declarado com zeros à esquerda não dá acesso por si só, que uma conta igual da outra agência não vaza para a carteira e que o estado muda quando a conexão Meta vence e é renovada. A mudança de carteira está na candidata local. A prova hospedada é abrir `/inicio` na sessão da agência fictícia e conferir Google Ads pendente no Horizonte, após uma publicação do pacote.

### Conferência visual da carteira em 03/12

- A bancada dev-only `/exemplo/agencia?carteira=dupla` passou a mostrar os estados de acesso no componente real da carteira, com dados fictícios. No Chrome, conferi Meta vinculada e Google Ads aguardando confirmação em fichas distintas. O cenário de 50 clientes paginou de 1–10 para 11–20 e a busca encontrou apenas o cliente 49, com os dois estados na ficha certa. Em largura de 390 px, ambos os estados couberam na tela, sem rolagem lateral.
- A nova leitura somente do Horizonte no QA ainda retornou zero conclusões gravadas. O aceite de **1 marcada e 0 a realizar** na Mesa permanece pendente.

### Organização da carteira para revisão em 03/12

- Na candidata local, a página abre com Clientes, Contas Meta vinculadas, Acessos pendentes e, para a agência com concessão de cadastro, Vagas disponíveis. O total Meta usa o ID externo distinto das contas ativas e vinculadas a conexões vigentes dos negócios autorizados. A ficha ainda é a origem da plataforma Google Ads solicitada. O total de vagas vem da mesma operação do cadastro existente.
- A lista tem três colunas: Cliente, Acessos de anúncios e Criativos. A busca e o filtro ficam junto à tabela. O menu de agência chama a entrada de Carteira. Quando um cliente está aberto, Início continua apontando para a visão daquele cliente. A bancada mantém a simulação e os cenários em controles recolhidos, depois da carteira.
- No Chrome, conferi o tema escuro em desktop e 390 px sem rolagem lateral. Com 50 clientes, conferi segunda página, busca, abertura da ficha do cliente 35, retorno com a busca preservada e botão de entrada no cadastro. O teste local também cobre o total Meta deduplicado, a indisponibilidade de acesso entre agências e o efeito de expirar ou renovar o vínculo. Esta revisão ficou local.

### Visão operacional da agência

- A carteira mostra vínculo, ID Meta quando a conta está identificada, resultados Meta do período e criativos por anunciante. A consulta rápida roda ao clicar na linha. Usa o leitor existente e valida a carteira da sessão, o negócio e a conta no servidor, sem trocar o negócio ativo. Período padrão: mês até a data atual. Dados ausentes, acesso indisponível, período parcial e zero medido continuam distintos.
- A ficha abre com o nome do anunciante, vínculos, próximo passo e resultados. Evolução diária, verba e histórico ficam recolhidos. No Chrome, a ficha fictícia com leitura exibiu conta, 105 conversas no detalhe e o mesmo número na carteira. A ficha com Google Ads pendente exibiu o aviso de acesso e o estado sem métricas. Conferi a ficha em desktop e 390 px sem transbordamento lateral.
- Ensaio local com duas agências confirmou que a consulta de resultado de outra carteira é barrada antes da chamada ao backend e que a consulta autorizada chega à conta exata. A revisão ficou local, com dados fictícios para demonstrar os ramos da interface.

### Carteira e ficha simplificadas em 03/12

- A carteira começa por Cliente, Plataforma e Resultados. Os quatro indicadores saíram do topo. O filtro usa pendências de acesso. A ficha tem as mesmas plataformas, com Conversas e Investimento no mesmo bloco de resultados e o próximo passo quando há ação de cadastro ou acesso. A navegação da agência retirou Criativos. A capacidade continua sendo aplicada no cadastro.
- O investimento combina leituras do mesmo anunciante, período, moeda e fuso. A prévia demonstra 105 conversas da Meta e R$ 420,00 de investimento de Meta e Google Ads para Café Manacá. Ateliê Ipê mostra apenas Meta. A leitura autenticada da carteira ainda usa Meta. Google Ads depende de vínculo autorizado ao anunciante para incluir dados reais nesse bloco.
- A candidata passou em nove testes locais e no build. No Chrome, carteira e ficha couberam em 390 px sem rolagem lateral. O ensaio de 50 clientes paginou, filtrou pendências e voltou da ficha mantendo a busca. A revisão ficou local.

### Ajuste após a revisão de Victor em 03/12

- Victor aprovou a carteira simplificada e pediu a ficha anterior do cliente. A carteira mantém suas três colunas. A ficha recupera os vínculos, o próximo passo, os quatro indicadores e o acesso a Criativos do cliente. A revisão segue local.
