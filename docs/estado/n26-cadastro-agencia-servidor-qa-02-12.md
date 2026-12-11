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

### Conferência do push e próximo aceite em 04/12

- O GitHub recebeu `27a86cb810e4fba5d82e16d9836f8276778a54da`. A Vercel marcou a prévia automática `dpl_Dx2Cm3JyaYDQRpgvnwtBbyWY7PWg` como Ready. O endereço fixo de QA continua apontando para `dpl_8YgRNSbUcUXas5dNeVJRid6XqcwK`.
- O checkout Git do push ainda tem a carteira anterior e o link simples no rodapé da ficha. A carteira aprovada, a consulta rápida por cliente e o novo botão Voltar à carteira estão na candidata `webapp-cadastro-agencia-qa-02-12`. Em 04/12, a candidata passou em nove testes, compilou com a checagem de tipos e reabriu a carteira e a ficha na prévia local.
- Próximo aceite de QA: usar o pacote da carteira aprovada no projeto isolado. Na agência fictícia, abrir `/inicio`, conferir Cliente, Plataforma e Resultados, abrir a ficha e voltar mantendo a busca. No ambiente hospedado, confirmar Google Ads pendente quando a única evidência for a declaração da ficha. Com Meta vinculada, confirmar que a consulta usa a conta e o período do anunciante selecionado.
- Consulta de 04/12 ao banco de QA encontrou zero conclusões para o Estúdio Horizonte. O teste com dados controlados confirmou 1 marcada e 0 a realizar. O aceite hospedado exige a sessão do gestor em um dia com reserva de teste e o contador persistido após marcar a reunião.
- A próxima frente funcional é GOO-01 / AG-08. Automações comprova o vínculo autorizado de um customer no MCC, período, fuso, moeda e conversões. A Central integra o vínculo à carteira e aos resultados do anunciante após essa prova.

### Publicação e aceite da carteira no QA em 04/12

- Após a autorização de Victor, a candidata `webapp-cadastro-agencia-qa-02-12` foi publicada no projeto `v2-g/v2g-webapp-qa`. A Vercel marcou `dpl_4xVLuJSCM2XWUQJG2anXoS6dkCx4` como Ready e o alias `v2g-webapp-qa.vercel.app` foi conferido nesse deployment.
- No Chrome, a **Agência Agenda Cauã — QA FICTÍCIA** abriu a carteira de dois anunciantes com as colunas **Cliente**, **Plataforma** e **Resultados**. A busca `Cedro` deixou uma linha. A seleção abriu a ficha do Estúdio Cedro. O botão **Voltar à carteira** levou a `/inicio?busca=Cedro`, com `Cedro` preenchido no campo e a ficha do Cedro como único resultado da lista.

### Recuperação de reunião do dia anterior na Mesa em 04/12

- A consulta anterior da Mesa lia as últimas 24 horas. Uma reunião de manhã do dia anterior sumia de Outros briefings depois do horário equivalente no dia seguinte, embora a ação permitisse concluir reuniões anteriores. O teste capturou o defeito com uma reserva de 25 horas antes.
- A candidata local passou a consultar as últimas 48 horas para a Mesa. A janela adicional só supre fichas sem reserva mais recente nem conflito de conciliação nessa janela recente. O contador Hoje continua usando o dia de Brasília. A leitura da agência para agendar continua com a janela anterior.
- Dez testes locais passaram. A prova concluiu a reunião antiga em Postgres descartável e verificou o estado ao recarregar. Confirmou também que ela não conta em Hoje e que a reserva mais recente conserva seu horário e chave. O teste hospedado ainda depende da publicação do pacote da Mesa e da sessão do gestor.

### Publicação da correção da Mesa no QA em 04/12

- A Vercel marcou `dpl_9rKSEAWaNfvDghHLBg58jpatCf8h` como Ready no projeto `v2-g/v2g-webapp-qa`. O alias de QA foi conferido nesse deployment. Os dez testes locais também passaram antes do aceite hospedado.
- Antes do teste do Cauã, o banco de QA retornou zero conclusões para o Horizonte. Às 15h39, o grupo **🎯 03 | SuperGestores** mostrou como entregue o pedido para localizar a reserva de **03/12 às 9h** em **Outros briefings**, marcar como realizada, recarregar e comparar os números de **Hoje**. O aceite depende da resposta do Cauã.

### Conferência dos acessos da carteira em 04/12

- No QA hospedado, a carteira da agência fictícia exibiu dois anunciantes. O filtro **Acessos pendentes** deixou só o Horizonte, com **Google Ads · Aguardando acesso** e **Sem dados**. A consulta ao banco confirmou que nenhum dos dois anunciantes tem conta Meta vigente. A prova de resultados reais continua dependente de uma conta autorizada e vinculada ao anunciante exato.

### Validação Meta e direcionamento Fleetlink em 04/12

- A leitura no banco de QA confirmou a conta Meta ativa do Dúú, `act_1165478988908157`, no vínculo legado já existente da Piligrin. A sessão do Chrome estava na agência fictícia e não tinha acesso à Piligrin. A prova na versão hospedada aguarda a sessão autorizada da Piligrin. Para comparação, a prova histórica de 01–07/11 registrou 105 conversas e R$ 281,80 no QA.
- O pedido de validação da Fleetlink foi enviado ao chat **Supergestor — automações Meta e Google**. O aceite depende da hierarquia autorizada e do vínculo exato entre agência, anunciante, customer e gestor no QA, com período, fuso, moeda e ações de conversão.

### Aceite Meta na carteira e na ficha em 04/12

- Na sessão autorizada da Piligrin no Chrome, **Consultar resultados** na linha do Dúú Gomes mostrou **80 conversas e R$ 228,10 investidos**, de **01 a 04/12**, com leitura parcial. Abrir a ficha do Dúú confirmou os mesmos números, o mesmo intervalo e a conta `act_1165478988908157`. Uma campanha tinha dados e nove estavam sem registros no intervalo.
- Aplicar **01 a 07/11** na ficha manteve o mesmo anunciante e conta, com **105 conversas e R$ 281,80 investidos**, iguais à referência histórica. A carteira rápida mostra o mês corrente e o recorte personalizado é aplicado na ficha.
- Automações confirmou a hierarquia Google da Fleetlink com a prova da API. A busca no QA não comprovou os IDs internos da Nota 360, da Fleetlink ou da vaga; o gestor nominal segue pendente de confirmação. Nenhum vínculo foi gravado.

### Conferência da Nota 360 e da Fleetlink no QA

- Victor confirmou **Cauã Carlos** como gestor do piloto. O QA tem um perfil correspondente, com e-mail confirmado e papel de operador. A consulta não encontrou atribuição dele para registros identificados deste piloto. A decisão foi repassada ao chat de Automações.
- Em leitura no QA, a busca por nomes normalizados de Nota 360 e Fleetlink, pelo site da Fleetlink e pelo customer `8853948773` em contas e execuções não encontrou candidatos. Também retornaram zero os vínculos ativos da agência, as concessões QA e as unidades nominais do escopo. A busca por pedidos e unidades comerciais pelo nome e pelo e-mail de teste já indicado retornou zero. Esse e-mail também não retornou usuário no QA. Cadastros com outra identidade exigem seus IDs exatos.
- O piloto pede uma vaga nova e dedicada, conforme a decisão de Victor já registrada pela frente de Automações. O próximo passo é identificar o titular autorizado da Nota 360 e as fichas corretas. Para um novo cadastro, completar os dados legais da agência e a razão social, o documento e município/UF da Fleetlink. Com autorização para gravar, atribuir a vaga ao anunciante, registrar o vínculo do customer e atribuir Cauã. O aceite no QA exige reabrir a ficha e verificar a leitura autorizada pelo ID exato, com período, moeda, fuso e métricas. A verificação atual foi somente leitura.

### Retorno do Cauã sobre a Mesa no QA em 04/12

- Às 17h06, Cauã enviou dois prints no grupo **🎯 03 | SuperGestores**. A lista mostrou **Estúdio Horizonte — QA FICTÍCIO** em **Outros briefings**, com a reserva de **03/12 às 9h**. O resumo de **Hoje (04/12)** mostrou **0 marcadas e 0 a realizar**. O segundo print mostrou **Realizada** na ficha, com a opção **Desfazer conclusão**. Os prints documentam uma única leitura dos contadores.
- A leitura do banco de QA confirmou **uma conclusão** gravada às **17h05min09s de 04/12**, horário de Brasília, para essa ficha na carteira do gestor. Os contadores de Hoje usam a data da reserva, e a reunião de 03/12 permanece em Outros briefings. O Cauã relatou que continua vendo a reunião na aba. A lista mostra o horário da reserva e o status Realizada aparece dentro da ficha.

### Status Realizada na lista de Outros briefings

- A candidata mostra o selo **Realizada** ao lado do nome do anunciante em **Outros briefings** quando a conclusão está confirmada. O ensaio renderizou a Mesa antes e depois de concluir uma reserva do dia anterior e verificou que o selo apareceu na linha certa e **Hoje** permaneceu em **0 marcadas e 0 a realizar**. Os dez testes do cadastro e da Mesa e a checagem de tipos passaram.
- A leitura do banco de QA continuou retornando uma conclusão para o Estúdio Horizonte. O endereço fixo de QA ainda apontava para `dpl_9rKSEAWaNfvDghHLBg58jpatCf8h`, anterior ao selo. Falta publicar a candidata e conferir a lista na sessão do gestor.

### Publicação do selo Realizada no QA em 04/12

- Publicada a candidata no projeto `v2-g/v2g-webapp-qa`, após autorização de Victor. O endereço fixo de QA resolveu para `dpl_F759V4k6TGt56bUEwsraKujzux9y` em estado Ready. Os hashes do componente e do CSS enviados bateram com a candidata verificada. O banco de QA confirmou uma conclusão do Horizonte, gravada às 17h05min09s.
- A sessão disponível no Chrome voltou à carteira da agência ao abrir a Mesa. Às 17h58, o grupo **🎯 03 | SuperGestores** recebeu o pedido de um print da lista na sessão do Cauã com o selo em **Outros briefings** e os números de **Hoje**, sem necessidade de abrir a ficha ou alterar o estado. A confirmação visual depende desse retorno.

### Aceite do selo na Mesa do Cauã em 04/12

- Às 18h06, Cauã respondeu “agora sim” no grupo **🎯 03 | SuperGestores** com um print da lista de **Reuniões de acesso** no QA. Em **Outros briefings**, a linha de **Estúdio Horizonte — QA FICTÍCIO** mostrou a reserva de **03/12 às 9h** e o selo **Realizada** ao lado do nome, com o briefing fechado.
- No mesmo print, **Hoje (04/12)** mostrou **0 reuniões marcadas e 0 a realizar**, os mesmos números observados antes da publicação do selo. Aceite visual concluído no QA hospedado.

### Alinhamento do piloto Fleetlink no QA em 04/12

- Pedido encaminhado ao chat **Supergestor — automações Meta e Google**. A Central cuida do cadastro e da capacidade no WebApp: Nota 360 como agência, Fleetlink como anunciante, uma vaga dedicada de QA e Cauã Carlos como gestor da agência. Automações cuida da origem Google, da autorização de leitura para o escopo da agência e do contrato de vínculo e resultados. O titular previamente indicado ainda não tem usuário localizado no QA. A busca por nome, ID Google e site não encontrou Nota 360, Fleetlink, concessão ou vínculo nesse ambiente. O perfil de operador do Cauã foi confirmado.
- Para seguir pelo cadastro de agências do QA, a concessão temporária deve estar ligada a uma agência de ensaio e ao titular confirmado. O fluxo exige esse titular e a atribuição da agência ao gestor antes do cadastro do anunciante. Ainda precisamos do acesso legítimo da Nota 360 no QA e das fichas oficiais da agência e da Fleetlink. A capacidade de ensaio independe do checkout.
- Prova de referência de Automações em 01/12: customer `8853948773`, MCC `2848197849`, BRL e America/Sao_Paulo. De 23 a 29/11, a API retornou R$ 366,20 de investimento, 1.905 impressões, 95 cliques, zero conversões principais e dois eventos em Todas as conversões. Comparar a ficha da Fleetlink com esse mesmo recorte depois de confirmar o vínculo pelos IDs e publicar o consumidor Google em QA. O acesso na carteira publicada ainda depende de um vínculo próprio. O ID declarado na ficha só indica a conta pedida.

### Preparação do convite e da vaga Fleetlink no QA em 04/12

- O endereço público de entrada `https://v2g-webapp-qa.vercel.app/entrar` respondeu HTTP 200 sem sessão. O e-mail de Matheus indicado no piloto continua sem usuário localizado em Auth no projeto QA. O formulário Primeiro acesso atual exige compra aprovada ou autorização contratual histórica. Para este ensaio, a via preparada é um convite de Auth exclusivo do QA, com confirmação e criação da senha pelo próprio Matheus.
- Em Authentication no Supabase QA, conferi a opção **Users → Add user → Send invitation**, o Site URL apontando ao QA, o retorno `/auth/confirmar` permitido e o SMTP personalizado ativo. O modelo Invite user usa o link padrão, ainda sem passagem dirigida à criação de senha. Preparação local do destino do botão no modelo exclusivo do QA: `https://v2g-webapp-qa.vercel.app/auth/confirmar?token_hash={{ .TokenHash }}&amp;type=invite&amp;next=%2Fredefinir`. Ensaio isolado da rota real com tokens fictícios abriu `/redefinir` para convite válido e recusou o inválido. Aplicação do modelo e convite real ficam pendentes de autorização de Victor. A entrega de e-mail não foi testada.
- Depois da confirmação do e-mail pelo titular, a concessão de ensaio usa `agency_enrollment_qa`, com o ID da raiz de teste, o ID do titular, `slots=1` e validade definida na ativação. Para esse fluxo, a raiz da Nota 360 deve estar marcada como registro de ensaio e atribuída ao Cauã em `manager_accounts`. O cadastro da Fleetlink ocupa a vaga pela ação normal e sua confirmação é relida em `agency_advertisers`. A chave da concessão é o ID da agência, sem pedido ou unidade comercial.
- Automações preparou o [rascunho do vínculo](../../../webapp-supergestor-automacoes-local-25-11/VINCULO-FLEETLINK-NOTA360.local.json) para receber os IDs internos e manteve `8853948773` como conta Google comprovada. A capacidade temporária deste piloto e o vínculo Google são dois passos. O primeiro já tem fluxo de cadastro em QA. Para o segundo, a operação persistente que comprova acesso do customer na ficha ainda precisa ser fechada por Automações. Nenhum registro remoto foi aberto nesta preparação.

### Pagamento e primeiro acesso da Nota 360 em 06/12

- Victor descartou o convite administrativo. O titular cria a própria conta pelo formulário **Primeiro acesso**, com o e-mail do pedido elegível. Os formulários de produção e QA responderam HTTP 200. Para uma compra real registrada em produção, o endereço verificado é `https://app.v2gmidia.com.br/entrar?modo=cadastro`.
- A busca somente de leitura em produção e QA pelo e-mail informado, por Matheus/Nota 360/Notta e pelas unidades Versan Logistic, Fleetlink e Brotherhood não localizou pedido correspondente, unidade de entrada ou acesso elegível. As fontes consultadas não trouxeram crédito bancário que permitisse identificar o pedido e o ciclo coberto. O relato de Versan paga permanece histórico. Nenhuma baixa nem criação de pedido ou identidade foi realizada.
- Victor informou que Matheus costuma fazer Pix nos dias **10 e 15**, quando os clientes dele pagam. A informação fica como rotina relatada. Para conciliar a entrada já feita, localizar o pedido pela referência exata e cruzar data, valor e identificador do Pix creditado à V2G.

### Rascunho do pedido Pix da Nota 360 em 07/12

- E-mail do pedido: `nottamarketing01@gmail.com`. Modalidade preparada: venda assistida com **Pix direto**, sem gerar cobrança. Razão social candidata: **Notta Marketing Ltda.**, CNPJ público `58.221.590/0001-62`, localizado em cadastros públicos secundários pelo nome e pelo sócio Matheus Zambrotti Tomaz. Validar que é o contratante desta compra pelos dados oficiais do titular ou da operação. Releitura de produção encontrou zero pedidos para o e-mail ou para o CNPJ candidato.
- O extrato PJ da Cora até 30/11 corrobora créditos sob a identificação **NOTTA MARKETING**, incluindo **R$ 500 em 11/11** e **R$ 2.500 em 16/11**. Ele traz data, valor e identificação textual, sem ID da transferência nesta exportação. O comprovante que Victor enviará deve identificar o crédito específico e permitir confirmar as contas e o ciclo a que se aplica. O valor do pedido, o período e a quantidade ficam aguardando essa conciliação.
- O WebApp exige e-mail, razão social, documento, quantidade e período para salvar o pedido assistido. Com os dados confirmados, usar a operação de **Registrar pedido pendente** no WebApp oficial. Conferir valor, origem e ausência de duplicidade. Registrar o comprovante e aprovar só o Pix reconciliado. O registro de Pix direto por si só não nomeia as unidades do pedido. A atribuição a um anunciante depende de vínculo próprio confirmado.
- Rascunho local. Nenhum pedido, pagamento, cobrança ou usuário foi criado. Após a baixa, Matheus usa o [Primeiro acesso](https://app.v2gmidia.com.br/entrar?modo=cadastro) com o e-mail e o documento do pedido para criar a própria conta.

### Comprovantes da Notta conferidos em 07/12

- Victor enviou dois comprovantes do Inter de **NOTTA MARKETING**, CNPJ final **0162**, para a conta PJ da V2G na Cora. Cada comprovante bateu com um único crédito no extrato por data, valor e pagador: **R$ 500,00 em 11/11/2026** e **R$ 2.500,00 em 16/11/2026**, total de **R$ 3.000,00**. Os originais foram preservados em cópia privada e validados pelo hash. Os comprovantes trazem identificadores distintos de transação.
- Consulta de produção pelo e-mail da compra, CNPJ e referências dos dois Pix retornou zero pedidos correspondentes. A confirmação do crédito já está concluída. Para registrar o pedido corretamente, falta confirmar a competência e as contas cobertas por cada Pix. O histórico indica Versan Logistic como candidata aos R$ 500,00 e mantém pendente a alocação dos R$ 2.500,00 e do possível crédito de Curi. Nenhuma baixa ou cobrança foi registrada no WebApp.

### Alocação dos Pix de novembro confirmada por Victor

- Victor confirmou **R$ 500,00 para Versan Logistic** e **R$ 2.500,00 para as outras cinco contas**, Fleetlink, Sfinge Mobilidade Elétrica, Curi Arborismo, Brotherhood Barbershop e Navegue Seguros. Competência **11/2026**, seis contas, **R$ 3.000,00**, Pix direto com as duas referências. A releitura de produção encontrou zero pedidos para o e-mail, o documento ou as referências de Pix.
- O endereço oficial de Pedidos devolveu a sessão disponível à página Início. Existe um perfil confirmado de operador de Victor no banco de produção. A criação e a baixa exigem uma sessão autorizada de operador; não houve escrita. O formulário de pedido assistido também pede a declaração do comprador sobre vendas por WhatsApp. A ata consultada registra vendas por WhatsApp ou presencialmente para clientes da agência, mas não registra essa declaração específica do contratante.
- Victor confirmou posteriormente que Matheus vende pelo WhatsApp. Na retomada, a sessão do WebApp ainda exibia **TESTE-20-09-B** e o painel de Pedidos voltou para Início. A releitura de produção retornou zero pedidos e zero aprovações para a Nota 360. Falta somente retomar pela sessão de operador no WebApp oficial.

### Baixa de novembro e Primeiro acesso liberado em 07/12

- Em **Pedidos assistidos** do WebApp oficial, os dois créditos já conciliados foram registrados e aprovados no pedido `7a0a0214-8494-4d68-bb2b-25a52762a63e` da Notta Marketing Ltda. A baixa cobre **R$ 3.000,00 de novembro de 2026**, em seis unidades. A alocação por anunciante consta na referência do comprovante. As unidades ainda dependem de vínculo nominal próprio.
- A tela exibiu o pagamento aprovado e a instrução de entrada pelo e-mail da compra. A releitura de produção confirmou `payment_approved`, as duas referências de Pix no pedido, seis unidades e um evento de cada etapa, comprovante e aprovação. O pedido não tem cobrança, checkout ou assinatura em provedor de pagamento.
- O [Primeiro acesso](https://app.v2gmidia.com.br/entrar?modo=cadastro) respondeu HTTP 200. O pedido atende à regra de cadastro por compra aprovada para o e-mail e o CNPJ registrados. Cabe a Matheus criar a própria conta e confirmar o e-mail.

### Primeiro acesso e preparação da ficha Fleetlink em 08/12

- **Produção.** No grupo NOTTA 360 🤝 V2G, Matheus leu o link, perguntou se era o acesso geral e recebeu a confirmação de Victor. A leitura da autenticação pelo e-mail da compra ainda retornava zero contas. Após a confirmação do titular, conferir o e-mail confirmado e a presença do negócio do pedido na seleção dele.
- **Concessão no QA.** As funções de cadastro e de ficha estão instaladas. O perfil de operador do Cauã existe. As buscas no QA ainda retornaram zero identidade de Matheus, acesso elegível pelo fluxo existente, raiz Nota 360, ficha Fleetlink, vínculo entre os dois, vaga vigente e atribuição de Cauã à Nota 360. O cadastro pelo titular em produção usa uma base de autenticação independente. A vaga de teste depende de um perfil confirmado no próprio QA. Com esse ID, usar uma raiz de teste ativa e atribuída ao Cauã, conceder uma vaga com validade, e conferir uma vaga livre antes do cadastro e zero após a primeira inclusão.
- **Ficha preparada.** Nome Fleetlink, plataforma Google Ads, customer `8853948773`, site `https://fleetlink.com.br/` e ramo **Outros · Rastreamento veicular e gestão de frotas**. O [site da Fleetlink](https://fleetlink.com.br/a-fleetlink/) publica o CNPJ `21.428.334/0001-30`. A [ficha cadastral pública](https://cnpj.biz/21428334000130) traz a razão social **Ivo Henrique Goncalves Tomaz Comercio e Servicos de Eletronicos** e **Niterói/RJ** para o mesmo documento. A validação local da candidata aceitou esses dados e o código de município `3303302`. A procura adicional no QA pelo documento ou pela razão social retornou zero. Usar `/inicio/anunciantes` e conferir que a ficha recarregada mantém o ID devolvido pelo cadastro.
- **Mesa do Cauã.** Automações confirmou o caminho **Mesa → Clientes Google em homologação → Fleetlink**. A instalação da leitura e a ativação continuam pendentes. Antes de ativar, registrar a autorização da Fleetlink para o uso do customer `8853948773` via MCC `2848197849` no piloto e conferir os IDs do titular, agência, ficha e gestor. Na sessão do Cauã, comparar semanal e mensal com a fonte Google de 01/12. Sem escrita no QA neste acompanhamento. [Roteiro de conferência](../qa/vinculo-google-mesa/README.md)

### Primeiro acesso publicado e testado no celular em 08/12

- A candidata `C:/Users/victo/v2g-deploy/webapp-primeiro-acesso-qa-08-12` partiu da versão publicada da carteira e da Mesa. A atualização portou quatro arquivos de interface e texto, preservando as ações e a retomada comercial do QA. Tipagem da candidata passou. O alias `v2g-webapp-qa.vercel.app` foi confirmado no deployment `dpl_GAfF56rkSH9E4eymjPVZcSnTxPgD`, projeto `v2g-webapp-qa`. O domínio oficial continuou no projeto separado `v2g-deploy-webapp`, deployment `dpl_DdbfKiTravtDy4gTLxZz2RK1x11V`.
- O formulário foi conferido a 390 px, em uma coluna e sem rolagem horizontal. CNPJ inválido manteve o foco no campo. Após a correção, o cadastro criou uma conta nova e exibiu **Confira seu e-mail**. O botão foi conferido em largura de celular em uma submissão com documento diferente do pedido, que exibiu a resposta neutra. O pedido e o negócio usados no teste positivo eram fictícios, com elegibilidade simulada no QA e sem chamada ao provedor de pagamento.
- O e-mail chegou à caixa de teste e o link apontou ao QA. Às 18h17min56s, uma requisição anterior ao clique manual confirmou o endereço e vinculou o pedido e o negócio. O clique manual às 18h19min15s recebeu HTTP 403 da validação do token e mostrou **Este link não é mais válido**. A tela não informou que a conta já estava confirmada. A origem da primeira abertura não foi estabelecida.
- Às 18h20min10s, o login com a conta de ensaio abriu `/inicio` no negócio **Primeiro Acesso 08-12 — QA FICTÍCIO**. O banco confirmou o mesmo titular no pedido e no negócio. A experiência do clique de confirmação segue pendente antes de recomendar o fluxo ao Matheus.

### Confirmação explícita de e-mail publicada e aprovada no QA em 08/12

- O link de cadastro abre `/auth/confirmar-email` e guarda a credencial em cookie temporário HttpOnly. A URL da tela e o formulário carregam somente um identificador. A validação ocorre no POST de **Confirmar meu e-mail**, com origem conferida e consumo do cookie após a tentativa. A resposta para link indisponível oferece login ou retorno ao Primeiro acesso. Passaram 25 testes locais, incluindo recuperação de senha e o caminho com `code`, além da tipagem. Os três testes dirigidos passaram também na candidata combinada.
- A publicação partiu de `webapp-relatorios-mesa-qa-08-12`, que já atendia o alias. A candidata combinada `webapp-confirmacao-email-relatorios-qa-08-12` preservou a ficha da Mesa e sua flag de QA. O alias `v2g-webapp-qa.vercel.app` foi conferido no deployment `dpl_9UHqrgTDJhizqYZzzR9FkPsDZtnG` em Ready. O domínio oficial permaneceu em `dpl_DdbfKiTravtDy4gTLxZz2RK1x11V`.
- Em tela de 390 px, o formulário criou uma nova conta de ensaio. O e-mail chegou à caixa de teste. O mesmo link abriu a página com botão duas vezes. Entre as aberturas e o toque, o banco de QA confirmou que o endereço continuava pendente, sem sessão e sem vínculo com o pedido de teste.
- Ao tocar em **Confirmar meu e-mail**, o endereço foi confirmado às 18h35min01s e a sessão abriu o negócio **Confirmação de E-mail 08-12 — QA FICTÍCIO**. Um login separado com e-mail e senha abriu `/inicio` no mesmo negócio às 18h35min26s. O banco confirmou o vínculo do titular com o pedido `2dec6379-68d5-46d3-bbb5-598d6bf35124` e com o negócio de ensaio. A conta do Matheus ficou fora deste teste.

### Primeiro acesso da Nota 360 liberado no QA em 09/12

- Victor autorizou liberar no QA o autocadastro de Matheus. A leitura confirmou em produção a conta, o e-mail, o acesso e o negócio do pedido oficial. O QA recebeu o registro de ensaio `qa-notta360-fleetlink-primeiro-acesso-20261209`, pedido `0e00fa09-e17f-455a-beea-3f7ec8d41105` e raiz fictícia `6337ff39-ac7f-4c28-b2db-46eec1ce0493`, usando o e-mail e o documento já conferidos. A aprovação de ensaio habilita o formulário normal. O registro referencia a aprovação oficial e tem uma unidade de ensaio. A releitura confirmou ausência de cobrança, assinatura e fila de e-mail comercial nesse registro.
- A Nota 360 de ensaio está atribuída ao Cauã no QA. Matheus cria a própria conta no [Primeiro acesso no QA](https://v2g-webapp-qa.vercel.app/entrar?modo=cadastro) e confirma o e-mail. A concessão `agency_enrollment_qa` exige o ID do titular confirmado e fica pendente até essa confirmação.
- O WhatsApp confirmou a entrega do link no grupo **NOTTA 360 🤝 V2G**. A mesma mensagem pediu a indicação do representante da Fleetlink que pode autorizar a leitura de métricas do Google Ads e os relatórios semanais e mensais no QA, ou a referência da autorização já dada. Automações confirmou que ainda não há representante ou delegação documentados. A ficha Google aguarda essa evidência e a conferência dos vínculos de QA. [Roteiro do piloto](../qa/vinculo-google-mesa/README.md)
