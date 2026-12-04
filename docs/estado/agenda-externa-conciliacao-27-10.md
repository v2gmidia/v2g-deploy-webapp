# Conciliação da agenda externa — 27/10/2026

## Fato verificado

Uma leitura autenticada e sem escrita do calendário autorizado encontrou a reserva real criada pelo fluxo público: evento confirmado em 28/10/2026, das 10h às 10h25 em `America/Sao_Paulo`. O evento expõe ID estável, horário, participante e o CNPJ preenchido no formulário. Nenhum evento foi criado, alterado, cancelado ou respondido nesta verificação.

Isso permite conciliar a reserva sem aceitar clique ou declaração do cliente como prova. O vínculo local exige, ao mesmo tempo:

- evento confirmado no calendário configurado;
- título da reunião inicial V2G;
- ID e `etag` do evento;
- e-mail participante igual ao e-mail verificado da compra;
- CPF/CNPJ do formulário igual ao documento do pedido aprovado;
- exatamente um negócio compatível.

Mais de um evento ou mais de um negócio compatível falha fechado para revisão. O evento importado usa a unicidade já existente de negócio, horário e `(calendar_id, google_event_id)`. Remarcação atualiza o horário do mesmo evento; cancelamento confirmado no Google encerra a reserva local. A aplicação não cria outro evento antes de tentar essa conciliação.

## Ativação externa ainda necessária

O código fica desligado por padrão. Para ativar somente leitura/conciliação no QA, uma pessoa autorizada precisa:

1. confirmar que a tabela e os índices de `20261014030000_onboarding_reserva_unica.sql` estão aplicados no projeto correto;
2. autorizar um cliente OAuth do Google Calendar com acesso de leitura aos eventos do calendário de `victor.cabral@v2gmidia.com.br` e gerar o refresh token correspondente;
3. configurar, sem expor valores: `GOOGLE_CALENDAR_CLIENT_ID`, `GOOGLE_CALENDAR_CLIENT_SECRET`, `GOOGLE_CALENDAR_REFRESH_TOKEN`, `GOOGLE_CALENDAR_ID` e `V2G_AGENDA_EXTERNA_READ_ENABLED=true`;
4. publicar no QA e provar com reserva fictícia: confirmação única, recarga, remarcação mantendo o ID, cancelamento, dois eventos concorrentes e dois negócios com mesmo e-mail/documento.

`V2G_AGENDA_PROPRIA_ENABLED` continua separado e desligado. Ligá-lo autoriza o WebApp a criar e apagar eventos, portanto exige outra decisão e teste. A confirmação externa de leitura não depende dessa autorização de escrita.

## Estado seguro enquanto não ativa

`/onboarding/concluido` continua usando a página pública. A tela agora avisa antes do link que quem já recebeu e-mail não deve abrir a agenda novamente. Depois que a agenda é aberta, o navegador passa a mostrar “Aguardando confirmação verificável”, esconde o atalho principal e só oferece nova abertura dentro da opção explícita “Não concluí a reserva ou não recebi o e-mail”. Esse marcador local reduz duplicidade, mas não é confirmação e nunca grava `onboarding_meetings`.

## Mesa de agências — ensaio de 01/12/2026

- `/supergestor/reunioes` consulta eventos em modo de leitura. O operador precisa corresponder a `V2G_AGENDA_MESA_OPERADOR_ID` e ter a agência raiz atribuída em `manager_accounts`. Os anunciantes vêm de vínculos ativos em `agency_advertisers`. O vínculo da reserva exige o código do anunciante e o e-mail verificado da agência.
- Para o piloto, usar `V2G_AGENDA_MESA_OPERADOR_ID` com o operador de QA de Victor e `V2G_AGENDA_MESA_CALENDAR_ID` com seu calendário. Configurar `V2G_AGENDA_MESA_CLIENT_ID`, `V2G_AGENDA_MESA_CLIENT_SECRET` e `V2G_AGENDA_MESA_REFRESH_TOKEN` juntos, usando o cliente dedicado. O escopo `https://www.googleapis.com/auth/calendar.events.owned.readonly` permite ler eventos das agendas que Victor possui. Configure `V2G_AGENDA_MESA_BOOKING_URL` com a página **Reunião de acessos V2G**, com o campo obrigatório **Código da reunião V2G**. Use o código mostrado pelo WebApp para cada ficha.
- Dois compromissos privados de teste foram criados e lidos no calendário de Victor, às 14h e 16h, com o mesmo participante. A prévia local reproduz as duas fichas e o total de 2 com dados de teste. O QA publicado ainda estava na versão de 25/11 e a consulta ao banco de QA devolveu falha de autenticação.
- Aceite remoto após publicação manual e configuração: abrir duas fichas da mesma agência de teste, reservar pela página Google com o mesmo e-mail e com o código de cada ficha, reabrir a Mesa como Victor e conferir as duas fichas, os dois horários e o total. Os códigos dos compromissos criados diretamente no calendário são fictícios. Depois do aceite com Victor, a troca para Cauã usa o calendário e o operador dele.

### Preparo local na madrugada de 01/12

- No piloto de agência, vínculo de gestor ausente, consulta indisponível e reserva em revisão têm mensagens próprias. Só a agência com atribuição confirmada e sem reserva pendente recebe a página de agendamento. Falha na atribuição deixa o link indisponível.
- Tipagem e 47 testes da agenda e de agências passaram. A compilação de produção com Webpack passou em uma cópia isolada. No servidor local desse build, `/supergestor/reunioes` redirecionou para login sem sessão e `/exemplo/vagas-agencia?visao=mesa-qa` retornou 404.
- Para editar a página do piloto, o Chrome recebeu do Google um pedido de reautenticação na conta corporativa de Victor. A página ficou aberta para ele concluir o login. A página de reservas, o consentimento do WebApp e o aceite no QA publicado ficaram pendentes.

### Página de reservas salva em 01/12

- A conta corporativa de Victor estava autenticada e permitiu criar a página **Reunião de acessos V2G**. O link para `V2G_AGENDA_MESA_BOOKING_URL` é a [página de teste](https://calendar.google.com/calendar/appointments/schedules/AcZssZ2_UqLfmMqpjxtLuo0fkEfKtZBjrA_s4Pw3IOZDBdkKqL8d2z4WHBso91s8J4lWh1z8wWhczYtN).
- O Google mostrou 16h30 e 16h55 nos dias 1 e 2/12, em Brasília, e exibiu o campo **Código da reunião V2G** no formulário público. A agenda não se repete, o campo foi marcado como obrigatório e a verificação de e-mail ficou ligada. O formulário de verificação foi aberto e fechado sem enviar uma reserva.
- A Vercel ainda servia o deployment de 25/11. Permanecem a autorização de leitura do WebApp, a publicação manual e a prova com as duas fichas do QA.
- Após o login de Victor, o Google Cloud exibiu **Acesso ao Google Cloud bloqueado** e exigiu a ativação da verificação em duas etapas na conta corporativa. A aba foi devolvida a Victor nessa tela. A Vercel ainda mostrava o deployment de 25/11 nesta conferência.
- Victor ativou a verificação em duas etapas. O console abriu o projeto **V2G QA Agenda Leitura** com a Calendar API habilitada, um cliente web de servidor e o escopo de leitura de eventos das agendas que o titular possui. A permissão está cadastrada no app Google. O consentimento da conta, a configuração do QA e a publicação da Mesa ainda são necessários para o teste das duas fichas.
- Victor informou que criou um novo segredo e concluiu o consentimento no Google. Na Vercel, a consulta aos nomes das variáveis de `v2g-webapp-qa` mostrou as credenciais legadas de outubro e nenhuma chave com prefixo `V2G_AGENDA_MESA_`. O alias de QA continuava no build de 25/11. A configuração dedicada precisa aparecer nesse projeto antes da publicação manual. As duas reservas na página Google dependem dos códigos das fichas no QA publicado.

### Credenciais salvas e pacote da Mesa para QA em 01/12

- O consentimento foi conferido pela leitura do calendário corporativo do piloto. O projeto `v2g-webapp-qa` recebeu `V2G_AGENDA_MESA_CLIENT_SECRET` e `V2G_AGENDA_MESA_REFRESH_TOKEN` como segredos no ambiente que serve o alias de QA. O redeploy `dpl_5ACAws9X5vzBDhdbCRexbnHHv3CJ` ficou READY usando a fonte de 25/11. Nenhum segredo foi registrado nesta documentação.
- Pacote local em `C:/Users/victo/v2g-deploy/webapp-agenda-mesa-qa-01-12`. A cópia preserva os hashes de 694 arquivos do manifesto publicado em 25/11 e inclui 16 fontes da Mesa, 6 alterações e 10 inclusões. O build com Webpack e a tipagem passaram, incluindo `/onboarding/concluido` e `/supergestor/reunioes`. O diretório de publicação não contém arquivos `.env*`.
- O operador de Victor foi conferido no Supabase de QA `zskpijnqgkqwxksqmzmf`. A consulta retornou zero agências atribuídas a esse operador com anunciantes vinculados e zero agências com duas fichas vinculadas. O QA tem contas de teste confirmadas, mas as duas fichas e a atribuição da agência ainda precisam ser preparadas para o teste.
- Victor publicou o pacote pela CLI. O alias `v2g-webapp-qa.vercel.app` apontou para `dpl_5d8pH42YZFkXneH7hNEoSPJ4Fv7d`, READY, com as seis variáveis da Mesa presentes. A sessão operadora abriu `/supergestor/reunioes` e mostrou zero reuniões em 01/12, compatível com a carteira sem anunciantes vinculados para o ensaio. A página Google expôs 16h30 e 16h55 de 02/12. A criação dos registros fictícios e as reservas aguardam autorização explícita de escrita no Supabase de QA.

### Conferência das duas reservas de QA

- Com autorização de Victor, foram criados no Supabase de QA uma agência fictícia e dois anunciantes fictícios, vinculados à mesma conta de teste com e-mail confirmado e atribuídos ao operador Victor de QA. O ensaio usou esse mesmo e-mail nas duas reservas da página Google e um código distinto de cada ficha.
- Victor concluiu a verificação do Google para as duas reservas. Na Mesa publicada, a ficha **Café Horizonte — QA** exibiu **02/12/2026 às 16h30** e a ficha **Estúdio Ipê — QA** exibiu **02/12/2026 às 16h55**, ambas da Agência Agenda V2G — QA FICTÍCIA, com horários de Brasília.
- Em 01/12, o QA listava os dois horários em Outros briefings. Em uma aba isolada, com o relógio do navegador simulado em 02/12 e os mesmos dados reais da integração, a seção Hoje exibiu **2 reuniões marcadas**, com 16h30 associado ao Café Horizonte e 16h55 ao Estúdio Ipê. A aba com horário simulado foi fechada após a conferência.
- A agenda do piloto segue sendo a de Victor. A conexão da agenda de Cauã depende do consentimento da própria conta e da configuração do operador correspondente.

### Preparação da agenda do Cauã para QA

- O Supabase de QA confirmou `caua.carlos@v2gmidia.com.br` com e-mail verificado e papel de operador. O ID correspondente é `45f996e1-5f2b-4bd3-ab19-5e8b19bc5c67`. Ele tem duas atribuições existentes, incluindo uma agência com fichas vinculadas. A consulta não identificou fichas fictícias nessa carteira. Para testar com dados fictícios de Cauã, preparar uma agência de teste com autorização própria.
- O aplicativo Google **V2G QA Agenda Leitura** está configurado como **Externo / Testando**. A lista de usuários de teste contém Victor. Adicionar a conta corporativa de Cauã permite que ele faça o consentimento do piloto. Nesse modo, o Google dá sete dias de validade ao token de renovação da Agenda. Para uma conexão permanente entre contas do Workspace da V2G, preparar um aplicativo OAuth interno com o mesmo escopo de leitura. [Validade dos tokens do Google](https://developers.google.com/identity/protocols/oauth2#expiration)
- Para autorizar o calendário de Cauã, Victor executa o comando abaixo e coloca o segredo do cliente web no formulário local. No mesmo computador, Cauã abre o fluxo no Google, escolhe a conta corporativa dele e permite a leitura dos eventos nas agendas que possui. O utilitário valida propriedade no calendário indicado e mostra o botão **Copiar token**. O retorno autorizado pelo app Google é `http://localhost:8765/oauth/callback`, portanto o navegador e o utilitário precisam rodar na mesma máquina. O token vai direto para o campo secreto da Vercel. [Permissões da Calendar API](https://developers.google.com/workspace/calendar/api/auth)

  ```powershell
  node 'C:/Users/victo/v2g-deploy/webapp/scripts/qa/autorizar-agenda-mesa-google.mjs' 'caua.carlos@v2gmidia.com.br' '558969455933-g052che5ojnli7idef6ihppjcq1fucup.apps.googleusercontent.com'
  ```

- No Google Agenda de Cauã, a página de reservas deve se chamar **Reunião de acessos V2G** e pedir **Código da reunião V2G** como campo obrigatório. O ID do calendário e o link da página vêm do mesmo calendário onde o Google grava a reserva. [Criação de uma página de reservas](https://support.google.com/calendar/answer/10729749?hl=pt-BR)
- Na troca direta, o projeto `v2g-webapp-qa` reutiliza `V2G_AGENDA_MESA_CLIENT_ID` e `V2G_AGENDA_MESA_CLIENT_SECRET` do app do piloto, e recebe o token de Cauã em `V2G_AGENDA_MESA_REFRESH_TOKEN`. Configurar também `V2G_AGENDA_MESA_CALENDAR_ID`, `V2G_AGENDA_MESA_BOOKING_URL` e `V2G_AGENDA_MESA_OPERADOR_ID` correspondente ao calendário e ao operador selecionados. Fazer um redeploy de QA após configurar. O código atual aceita um operador e um calendário por ambiente.
- Aceite: criar uma reserva com o código de uma ficha fictícia atribuída ao operador de Cauã. Conferir o evento Google, data e horário na ficha e o total do dia na Mesa com a sessão dele. Se o ensaio usar uma data futura, registrar separadamente o cenário do contador com o relógio da aba simulado, reproduzindo a prova do piloto.
- Alternativa administrada pela V2G: usar um calendário de reservas separado, de propriedade de uma conta da empresa, e adicionar Cauã como coanfitrião se o plano oferecer esse recurso. O conector lê o calendário da V2G usando o consentimento do titular. Para evitar conflitos com os compromissos de Cauã, selecionar o calendário dele na verificação de disponibilidade se a edição e as permissões o disponibilizarem. [Planos e recursos de agendamento](https://support.google.com/calendar/answer/16287038?hl=pt-BR) · [Verificação de disponibilidade](https://support.google.com/calendar/answer/16287054?hl=pt-BR)
- O superadministrador também pode conceder delegação no domínio a uma conta de serviço. Esse tipo de autorização permite agir em nome de usuários do domínio dentro dos escopos concedidos e requer outro mecanismo de credencial no WebApp. Para um calendário, a opção dedicada ou o consentimento do titular mantém o acesso mais estreito. [Permissões de contas de serviço](https://cloud.google.com/iam/docs/best-practices-service-accounts#avoid_using_domain-wide_delegation)
- Em 01/12, Victor mostrou a conta corporativa de Cauã na lista de usuários de teste. A pedido de Victor, a orientação foi enviada no grupo **🎯 03 | SuperGestores** da V2G TEAM. O WhatsApp exibiu **Entregue** às 18h56. O pedido inclui criar a página com o campo obrigatório, enviar seu link no grupo e alinhar o momento da autorização de leitura.

### Trabalho em paralelo à autorização

- A publicação QA `dpl_5d8pH42YZFkXneH7hNEoSPJ4Fv7d` segue READY e é a referência do piloto com Victor. Para o ensaio de Cauã, usar uma agência e uma ficha fictícias atribuídas ao operador dele, com e-mail de QA confirmado e código próprio. Após o link e o consentimento, validar a reserva na ficha e o total do dia na sessão de Cauã. A criação dos registros de QA fica sujeita à autorização explícita de escrita.
- A Mesa publicada já mostra o total de horários confirmados. **A realizar** depende de `concluirReuniao`, recebido apenas na prévia. O próximo trabalho local é persistir a realização em vínculo com a reserva identificada pelo calendário e ID do evento Google e exigir a atribuição da agência na ação de concluir. O contador deve sobreviver a uma recarga e tratar remarcações e cancelamentos sem reaproveitar a conclusão em outra reserva.
- Em paralelo ao teste, preparar a configuração do aplicativo OAuth **Interno** no Workspace (conta corporativa, escopo de leitura de eventos nas agendas de que é titular e retorno registrado). Validar esse cliente antes de substituir o cliente que está em teste.

### Página pública do Cauã conferida em 01/12

- O link enviado por Cauã abre a página de **Cauã Carlos**, com o título **Reunião de acessos V2G**, Google Meet e horários de Brasília. Abrir um horário expôs o campo obrigatório **Código da reunião V2G**. O formulário foi fechado sem enviar reserva. Cauã relatou que já entrou no QA com a conta corporativa. O consentimento de leitura segue pendente.
- Para `V2G_AGENDA_MESA_BOOKING_URL`, usar o [endereço direto do Google Agenda](https://calendar.google.com/calendar/appointments/schedules/AcZssZ1bupWrFAb6Vhfa5PCeuNZipwWl5Y9do0uoxXMg4W9akzqZLlCVdJ8wF6cXeC4f9OJC_mIillfX). A pasta de publicação do QA aceita esse formato, sem o redirecionador `calendar.app.google` ou o segmento de sessão `/u/0`. O ID do calendário que recebe as reservas ainda precisa ser confirmado na leitura autenticada.
- A página oferece 30 minutos, enquanto a conclusão do onboarding informa 25. A leitura da Mesa valida que o horário de fim é posterior ao de início e preserva o intervalo retornado pelo Google, portanto a diferença de duração não impede o ensaio. Alinhar a duração comunicada antes da liberação para agências.
- O retorno OAuth registrado leva ao utilitário local na mesma máquina em que Cauã consentir. Para autorização pelo computador dele sem transferir o segredo do cliente web, preparar um retorno HTTPS do QA e cadastrá-lo no cliente OAuth. O link público de reservas pode ser usado por qualquer convidado e tem função distinta do consentimento. [Cadastro do retorno OAuth para apps web](https://developers.google.com/identity/protocols/oauth2/web-server)

### Autorização remota do Cauã e contador persistente

Pacote isolado para publicação manual: `C:/Users/victo/v2g-deploy/webapp-agenda-caua-qa-01-12`. Parte da pasta publicada do piloto e porta as mudanças da Mesa. O fluxo remoto só abre para a conta corporativa aprovada no QA e exige nova confirmação da mesma sessão no retorno do Google. O token de renovação é gravado cifrado pelo servidor. A Mesa seleciona a agenda pela atribuição da agência e mantém o calendário do piloto de Victor em sua configuração atual.

1. **Concluído em 01/12.** No Supabase de **QA** (`zskpijnqgkqwxksqmzmf`), foi aplicada somente [a migração da Mesa](../../supabase/migrations/20261201223008_mesa_agenda_google_qa_e_realizacao.sql). O Supabase registrou a versão `20261201223008` e a conferência confirmou as duas tabelas vazias com RLS e a função acessível somente ao servidor da aplicação. O arquivo local foi renomeado para corresponder ao histórico do projeto, com o SQL idêntico.
2. **Concluído em 01/12.** No [Google Cloud](https://console.cloud.google.com/auth/clients?project=v2g-qa-agenda-leitura), projeto **V2G QA Agenda Leitura**, o cliente Web do piloto foi salvo com `https://v2g-webapp-qa.vercel.app/auth/agenda-mesa-google/retorno` nos **URIs de redirecionamento autorizados**, junto ao retorno localhost existente. O console confirmou **Cliente OAuth salvo**. O consentimento do Cauã ainda será feito no QA após a publicação.
3. Na Vercel, no projeto **v2-g/v2g-webapp-qa**, editar o ambiente que atende o alias de QA (Vercel chama o ambiente de **Production** dentro desse projeto de QA). Em 01/12 a consulta mostrou as variáveis do piloto, com alias READY no deployment `dpl_5d8pH42YZFkXneH7hNEoSPJ4Fv7d`. Reutilizar `V2G_AGENDA_MESA_CLIENT_ID` e `V2G_AGENDA_MESA_CLIENT_SECRET` do piloto neste mesmo projeto. Acrescentar:

   | Variável | Valor ou origem |
   | --- | --- |
   | `V2G_AGENDA_MESA_QA_OPERADOR_ID` | `45f996e1-5f2b-4bd3-ab19-5e8b19bc5c67` |
   | `V2G_AGENDA_MESA_QA_GOOGLE_EMAIL` | `caua.carlos@v2gmidia.com.br` |
   | `V2G_AGENDA_MESA_QA_BOOKING_URL` | [URL direta da página de Cauã](https://calendar.google.com/calendar/appointments/schedules/AcZssZ1bupWrFAb6Vhfa5PCeuNZipwWl5Y9do0uoxXMg4W9akzqZLlCVdJ8wF6cXeC4f9OJC_mIillfX) |
   | `V2G_AGENDA_MESA_QA_CHAVE` | Segredo novo de 32 bytes aleatórios em Base64URL, salvo como **Sensitive**. |
   | `V2G_AGENDA_MESA_QA_CALENDAR_ID` | Preencher só se a página grava as reservas em agenda diferente do calendário principal. Nesse caso, informar o ID exibido pelo Google para o calendário de reservas. |

   Para gerar a chave sem exibi-la no terminal, Victor pode executar:

   ```powershell
   node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))" | Set-Clipboard
   ```

   Colar diretamente no campo **Sensitive** da Vercel. O consentimento remoto salva o token por conta própria.
4. Victor publica manualmente a pasta nova no projeto de QA:

   ```powershell
   Set-Location -LiteralPath 'C:/Users/victo/v2g-deploy/webapp-agenda-caua-qa-01-12'
   npx vercel link --scope v2-g --project v2g-webapp-qa --yes
   npx vercel deploy --scope v2-g --prod
   ```

5. Após confirmar o alias de QA, Cauã abre [Conectar Google Agenda](https://v2g-webapp-qa.vercel.app/supergestor/reunioes/conectar-google), entra na QA e clica em **Autorizar leitura no Google** com sua conta corporativa. Confirmar **Autorização salva**. Para a prova operacional, usar uma ficha fictícia autorizada, reservar com o código dela e conferir o horário e o total na sessão dele. A fonte definitiva do ID do calendário é o calendário em que essa reserva aparecer.

**QA publicado em 01/12.** O alias `v2g-webapp-qa.vercel.app` apontou para `dpl_9s5oagAR5QP29WrmyZTiE7y81X9R` (**Ready**) após as quatro variáveis serem salvas. O link de conexão encaminhou para o login guardando o destino. A rota de retorno leu a configuração do QA e redirecionou uma chamada sem sessão de volta ao fluxo, com `estado=sessao`. A consulta ao banco confirmou que o consentimento de Cauã ainda não está salvo.

**Ensaio do Cauã em 01/12.** Às 20h02, o WhatsApp exibiu **Entregue** para as orientações em **🎯 03 | SuperGestores**. Cauã confirmou às 20h04 e o Supabase de QA registrou leitura autorizada do calendário principal dele. Com autorização de Victor, foram criados **Agência Agenda Cauã — QA FICTÍCIA** e **Estúdio Cedro — QA FICTÍCIO**, com o e-mail verificado do piloto de QA e vínculo exclusivo à Mesa do Cauã.

O Google confirmou uma reserva do **Estúdio Cedro** para **02/12/2026, das 9h às 9h30, horário de Brasília**. O convite recebido no e-mail de teste trouxe o código da ficha conferido no Supabase. A prova restante é exibir o horário na ficha na sessão do Cauã e conferir o total de **1 reunião** em **Hoje** em 02/12. Em 01/12, a reserva do dia seguinte pode aparecer em **Outros briefings**.

> **Aceite no QA em 02/12.** O pedido de conferência foi entregue às 12h02 no grupo **🎯 03 | SuperGestores**. Cauã enviou uma captura às 12h04. Na sessão identificada como Cauã Carlos, com a agenda de quarta-feira, 2 de dezembro, o cartão **Estúdio Cedro — QA FICTÍCIO** mostrou **09:00**. O cabeçalho de **Hoje** mostrou **1 reunião marcada** e **1 a realizar**.

> **Correção local em 02/12.** A conclusão do onboarding de agência passou a reconhecer a configuração da agenda do gestor de QA mesmo com a agenda do piloto desligada. O teste da própria página detectou a dependência anterior e passou com a correção. A bateria dirigida de agência e agenda passou com 52 testes, além da tipagem. A correção permanece local.

> **Pacote de publicação da correção em 02/12.** Pasta `C:/Users/victo/v2g-deploy/webapp-agenda-caua-onboarding-qa-02-12`. Comparação com o pacote da publicação `dpl_9s5oagAR5QP29WrmyZTiE7y81X9R` confirmou 716 arquivos idênticos e dois arquivos de código alterados: o pós-onboarding e seu seletor de agenda. Build aprovado. O teste do pós-onboarding validou a URL do gestor e o código do anunciante sem a configuração do piloto. O ensaio no Chrome da prévia local cadastrou um anunciante fictício, salvou ficha, escolheu Meta e Google Ads, concluiu o briefing e chegou à tela de reunião simulada. O cadastro daquela prévia usa estado em memória e não tem entrada publicada no QA. A prova remota desde o cadastro pela agência depende da ligação desse fluxo ao WebApp.

O contador de hoje preserva o total de reuniões marcadas quando o gestor marca uma como realizada. **A realizar** baixa em uma unidade e a reunião aparece em **Realizadas hoje**. Reabrir a Mesa mantém a marcação. Desfazer retorna a reunião às pendentes. Se houver remarcação, a conclusão do horário anterior não conta para o novo horário. Evento cancelado sai do total. Se a consulta das conclusões falhar, a Mesa mantém os horários confirmados e avisa que a contagem de pendências está indisponível.

Evidência local de 01/12: 51 testes de agências e agenda, tipagem e build do pacote passaram. O PostgreSQL local confirmou isolamento de papéis, atribuição ativa, idempotência e desfazer. No build local, o link exigiu login e preservou o destino. As duas rotas de consentimento devolveram 404 fora da configuração QA. Publicação, consentimento do Cauã e reserva de QA com a agenda dele ainda pendentes.

> **Publicação da correção em 02/12.** O projeto `v2-g/v2g-webapp-qa` ficou Ready no deployment `dpl_J2vsBJKyrG5jJvBr2khiowiytdh6`. A Vercel confirmou o endereço `v2g-webapp-qa.vercel.app` nesse deployment. Os acessos sem sessão ao pós-onboarding e à conexão do Google preservaram o destino no login. A prévia de entrada em lote retornou 404 no QA. A evidência do Estúdio Cedro às 9h comprova a leitura real na Mesa do Cauã com cadastro fictício previamente provisionado. O ensaio local do Estúdio 1 confirmou o caminho da colagem ao briefing e à agenda simulada, às 16h30, com 1 reunião marcada e 1 a realizar. Para executar o mesmo cadastro pelo fluxo publicado, falta conectar a entrada da agência à gravação autorizada no servidor.
