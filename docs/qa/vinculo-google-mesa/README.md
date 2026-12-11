# Relatórios Google na Mesa do QA

O vínculo e os relatórios da ficha autenticada usam o Supabase QA `zskpijnqgkqwxksqmzmf` e o WebApp `v2g-webapp-qa.vercel.app`. A instalação, a publicação do WebApp e a ativação do piloto são passos distintos.

Em 08/12, Victor autorizou a instalação no banco de QA. A migração `20261208211750_mesa_google_relatorios_qa` foi registrada no Supabase QA. A conferência retornou `instalado_e_conferido`, com 11 objetos esperados e nenhuma dependência ausente. A chamada de listagem com o papel `authenticated` sem identidade de sessão devolveu zero fichas. A instalação não cadastrou a Fleetlink, gravou relatórios, publicou o WebApp ou disparou mensagens. Na checagem de acesso do mesmo bloco, o e-mail informado para Matheus ainda tinha zero contas no QA. A autorização da Fleetlink segue aguardando confirmação da Central.

Na releitura da Central em 08/12, o e-mail indicado para Matheus continuava sem conta no QA, e o customer `8853948773` sob a MCC `2848197849` estava sem vínculo ou referência de autorização registrados. O teste de Primeiro acesso usou uma conta fictícia. O piloto real segue pendente.

Também em 08/12, Victor autorizou publicar a tela exclusivamente no projeto `v2g-webapp-qa`. A candidata `C:/Users/victo/v2g-deploy/webapp-relatorios-mesa-qa-08-12` partiu do deployment `dpl_GAfF56rkSH9E4eymjPVZcSnTxPgD` e mudou apenas os oito arquivos da ficha e de seus componentes. A tipagem e o build passaram. O alias QA apontou para `dpl_6r7bto2RZrHZoQ35e3v4uF5KMVk7`. O build incluiu a rota Google da ficha, o acesso sem sessão redirecionou para `/entrar` e a entrada retornou HTTP 200. O domínio oficial foi relido no mesmo deployment anterior, `dpl_DdbfKiTravtDy4gTLxZz2RK1x11V`. A sessão do Cauã e os relatórios reais na ficha ainda aguardam o piloto. A Central recebeu a base e a variável a preservar na próxima publicação de QA.

O QA passou à candidata combinada da Central, `dpl_9UHqrgTDJhizqYZzzR9FkPsDZtnG`, com a correção do Primeiro acesso e a rota de relatórios preservada no build. A leitura após essa publicação retornou zero contas para o e-mail indicado de Matheus e zero vínculos ativos ou referências de autorização para o par Fleetlink/MCC no QA. A Central registrou que o ensaio móvel passou com uma conta fictícia. [Registro da candidata combinada](../../estado/n26-cadastro-agencia-servidor-qa-02-12.md#confirmação-explícita-de-e-mail-publicada-e-aprovada-no-qa-em-0812)

## Antes de ativar o piloto Fleetlink

- **Central:** entregar os IDs da raiz Nota 360, da ficha Fleetlink, de Matheus como titular autenticado e de Cauã como operador atribuído à raiz. Confirmar a relação ativa da agência com o anunciante e a concessão QA de uma vaga em `agency_enrollment_qa`, com validade. O perfil de Cauã já foi identificado. Sua atribuição à agência segue pendente.
- **Victor e Automações:** confirmar que a Nota 360 tem autoridade da Fleetlink para incluir a conta Google Ads `8853948773`, sob a gerente `2848197849`, no piloto da V2G. O escopo é leitura de métricas da conta, geração dos relatórios semanal e mensal, armazenamento no QA e visualização na ficha pelo gestor designado, Cauã. Registrar quem concedeu a autorização, em qual papel, a data e a referência da evidência. A hierarquia da MCC comprova acesso técnico. A autorização da agência vem da confirmação do escopo.
- A ficha desta candidata é uma área interna da Mesa. A sessão de Matheus serve para o ingresso da agência e não recebe acesso à Mesa. Qualquer entrega dos relatórios à agência exige destinatário e canal aprovados separadamente.

## Instalação e conferência

1. Confirmar o projeto QA e rodar [conferir.sql](./conferir.sql). A consulta verifica a estrutura e as permissões sem ler registros de clientes. Em 08/12, o destino QA retornou `pronto_para_instalar`, com todas as dependências presentes e zero objetos do pacote instalados.
2. Em projeto QA ainda sem a instalação, usar [instalar.sql](./instalar.sql) em uma transação. O arquivo fica fora das migrations automáticas do repositório e cria apenas as estruturas do piloto. Rodar novamente a conferência e exigir `instalado_e_conferido` com os 11 objetos previstos. A consulta verifica a proteção das duas tabelas, as permissões do esquema e das oito funções, incluindo a entrada de gravação interna. Se retornar instalação parcial ou permissão divergente, manter a opção desligada e conferir o resultado da transação.
3. Com os IDs e a evidência validados, o responsável autorizado prepara em `mesa_google_qa_interno.vinculos` a linha com `business_id`, `agency_id`, `owner_profile_id`, `mcc_id`, `customer_id`, a origem `google_ads_api` e `referencia_autorizacao`. A atribuição do Cauã vem de `manager_accounts`. Deixar os campos de confirmação em branco para que o próprio gestor confirme na Mesa. A linha não altera permissões no Google.
4. Nas próximas publicações do WebApp de QA, preservar a carteira `/supergestor`, a ficha `/supergestor/clientes/[businessId]/google` e `V2G_MESA_GOOGLE_QA_ENABLED=true` na compilação e no runtime do projeto QA, apontado a `https://zskpijnqgkqwxksqmzmf.supabase.co`. A rota fica bloqueada se qualquer um dos dois valores divergir. Após preparar o vínculo, abrir **Mesa → Clientes Google em homologação → Fleetlink** na sessão legítima do Cauã, confirmar e reabrir a ficha para reler o par customer/MCC.
5. Executar uma rodada pontual do coletor no servidor, com a conta autorizada e a porta restrita de gravação `gravar_relatorios_google_mesa_qa`. Usar o adaptador `src/relatorios-para-mesa-qa.mjs` do pacote de Automações. A ficha mostra os relatórios mais recentes de cada cadência. Testar o botão **Copiar** em uma área local e verificar que outro gestor não tem acesso. Para a conferência histórica, usar a prova de 01/12, semana de 23–29/11 e mês de 01–30/11. O envio automático permanece fora deste piloto.

### Aceite pontual da Fleetlink

A ficha preliminar da Central foi incorporada ao rascunho local `VINCULO-FLEETLINK-NOTA360.local.json`. Depois do cadastro normal no QA, [conferir-ficha-fleetlink.sql](./conferir-ficha-fleetlink.sql) checa os IDs exatos antes de preparar o vínculo. Os quatro parâmetros, na ordem, são os UUIDs da Nota 360, do titular Matheus, da ficha Fleetlink e do operador Cauã. A checagem roda com uma conexão autorizada para a leitura de Auth no QA e retorna somente indicadores. O CNPJ e o customer declarados ajudam a reler a ficha. A autorização da Fleetlink continua exigindo uma referência própria.

O executador `src/aceite-google-mesa-qa.mjs` liga a referência da API à gravação e à conferência da ficha. A entrada usa a confirmação da Central e uma releitura servidor a servidor do vínculo registrado. Agência, anunciante, titular, gestor, MCC, customer e referência da autorização têm que coincidir. O executador usa a porta de gravação restrita do QA, confere período e texto dos dois relatórios na sessão do gestor e exige negação na sessão de outro gestor. Reprocessar a mesma prova preserva os registros. Os testes ligam essas portas ao banco local e simulam as sessões. A execução remota ainda depende de conectar as portas ao QA com a sessão legítima de Cauã e a sessão de controle.

A referência da API de 01/12 preserva sua data de coleta. Se outro período mais recente aparecer na ficha durante o ensaio histórico, o teste acusa divergência. Nenhum desses passos envia relatórios ou mensagens.

| Relatório | Período no Google Ads | Investimento | Impressões | Cliques | Conversões | Todas as conversões |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Semanal | 23 a 29/11/2026 | R$ 366,20 | 1.905 | 95 | 0 | 2 |
| Mensal | 01 a 30/11/2026 | R$ 479,57 | 2.511 | 122 | 0 | 3 |

Os números acima são da coleta de referência da conta Fleetlink em BRL, no fuso `America/Sao_Paulo`. O aceite registra os dois relatórios na ficha do Cauã e confere os valores exibidos contra essa coleta.

Se for necessário pausar o piloto depois de ativado, pausar a execução do coletor e desligar a opção do WebApp QA. Para retirar o acesso à conta específica, registrar a revogação do vínculo confirmado na via autorizada. Preservar o histórico para conferência.

## Prova local

`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --disable-warning=ExperimentalWarning --test scripts/conferir-vinculo-google-mesa-qa.mjs`

Os oito testes cobrem instalação, releitura da ficha, divergência de permissões, confirmação pela identidade correta, leitura do semanal e do mensal, duplicação, aceite pontual e revogação. O ensaio usa dados fictícios e PostgreSQL local. A rota da ficha também é renderizada no teste, com estado sem relatórios, dois períodos, textos e botões **Copiar**, além da recusa para outro gestor. O teste usa a sessão simulada e não confirma a ficha hospedada. A consulta de catálogo no QA foi somente leitura.
