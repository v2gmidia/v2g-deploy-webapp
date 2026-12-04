# V2G | App Review — pacote de execução

Versão: app-review-v2g-2026-11-25-v1. Responsável confirmado por Victor: Cauã Carlos. Identidade confirmada antes do envio. Central: suporte técnico e revisão. Victor: aprovação do pacote antes da submissão. Este documento não autoriza submeter à Meta, mudar modo do app, publicar/ativar/pausar anúncios, alterar verba, ligar pagamentos ou envios automáticos.

## 1. O que encontramos no painel hoje

App V2G MÍDIA, ID 1580613430339464, gerenciado pelo portfólio V2G Midia 1014960154276237. O painel mostra Publicado; isso NÃO significa permissões aprovadas. Em Analisar → Análise do app, o envio atual está Não enviado e vazio. O histórico mostra envio de 08/10/2026 às 19h52 BRT não aprovado. O detalhe do mesmo submission_id 1602738544793619 exibe referência a 26/09/2026 às 23h03 BRT; preservar ambas as datas e usar o ID para localizar, sem presumir que sejam novas submissões.
O feedback rejeita Marketing API Access Tier por chamadas insuficientes nos 15 dias anteriores àquela análise. As seis permissões foram rejeitadas por screencast sem percurso completo: login/consentimento, uso real e resultado. O texto pede explicar explicitamente se o app usa servidor-servidor ou System User. Nenhuma solicitação foi reaberta neste bloco.

## 2. Produto que a demonstração deve representar

Há três perfis: operador interno na mesa, agência com carteira e aplicativo do anunciante, cliente direto com seu próprio aplicativo. No B2B2B a agência acessa e os clientes dela não recebem login. O piloto Piligrin → Dúú → números/gráfico/criativos → carteira foi comprovado em produção; não inventar novo cliente ou atribuição.
A conexão Meta usa /auth/meta/iniciar → consentimento → /auth/meta/callback → /conectar/escolher. O callback deriva de NEXT_PUBLIC_SITE_URL; domínio oficial: https://app.v2gmidia.com.br/auth/meta/callback. A escolha e a listagem Meta são do WebApp; as métricas/ações de campanhas passam pelo backend. Não descrever toda a arquitetura como uma única chamada com o token do comprador.
A consulta de números usa GET /negocios/{business_id}/meta/campanhas, com sessão Supabase e vínculo de negócio/conta conferidos. No backend local inspecionado, fonte_meta_get instancia ClientMetaGraph com credencial de System User configurada no servidor. A credencial não foi lida. Logo, ver números não comprova, sozinho, uso do token Meta recém-concedido no OAuth. Cauã Carlos deve verificar o runtime e registrar essa origem honestamente.

## 3. Permissões — decisão por evidência, não pela lista antiga

O OAuth da fonte oficial pede seis escopos. Nenhum foi removido ou alterado neste trabalho.
ads_read — caminho de leitura existente: lib/meta/graph.ts:60–68 lista /me/adaccounts; backend/src/api/anuncios_leitura.py:65–116 e src/meta/leitura_anuncios.py:219,258 leem campanhas/insights. Demonstrar conta, período, valores, origem e usuário autorizado. Ainda faltam vídeo, chamada recente comprovada e acesso reproduzível do revisor.
pages_show_list — lib/meta/graph.ts:150–155 e app/(fluxo)/conectar/escolher/page.tsx:59–60 listam /me/accounts e exibem a escolha de Página. Registrar consentimento e Página devolvida ao próprio usuário. Não afirmar que isso lista todas as Páginas de um Business.
business_management — está no OAuth, mas a leitura inspecionada não demonstra uma chamada explícita de inventário do Business. Cauã Carlos deve mapear endpoint e uso real na tela ou propor adiar a solicitação. O nome de uma conta empresarial não prova uso desta permissão.
pages_read_engagement — há código de leitura de campos de Página e localização, incluindo backend/src/meta/graph.py:736–740 e WebApp lib/meta/geo.ts. Confirmar caminho ativo, credencial e resultado visível sem confundir campo ausente com WhatsApp inexistente. Não executar fluxo de publicação para fabricar evidência.
ads_management — há rotas de ativar/pausar no backend e lib/backend/ativacao.ts, mas a prova depende de mutação e de credencial compatível. O roteiro de setembro mandava ativar campanha real: essa etapa está retirada. Sem nova autorização de ensaio isolado, marcar evidência de escrita pendente; não publicar, ativar nem pausar campanha, mesmo para o vídeo.
pages_manage_ads — a fonte OAuth ainda contém observação de uso não exercido; o roteiro antigo registra lacuna. Não pedir Advanced Access sem uma funcionalidade atual, testável e corretamente vinculada a esta permissão. Cauã Carlos deve demonstrar a necessidade ou propor recorte menor para aprovação de Victor.
Marketing API Access Tier é recurso separado das permissões. Conferir os critérios e indicadores do painel; não gerar tráfego artificial nem declarar uma quantidade universal de chamadas. A exigência histórica de 15 dias não substitui as regras atuais do recurso. O guia geral atual exige ao menos uma chamada bem-sucedida por permissão nos 30 dias anteriores e informa que o registro pode demorar até dois dias.

## 4. Acessos e suporte — sem compartilhar senhas

Documento de trabalho: acesso Editor compartilhado com caua.carlos@v2gmidia.com.br em 25/11; acesso geral continua Restrito. Notificar pessoas ficou desmarcado. Isso não comprova login do Cauã; ele deve confirmar que abriu. Não foram compartilhadas chaves ou credenciais.

Meta Developers: usar perfil próprio aceito no app. A lista de Funções foi consultada e mostra Cauã Carlos como Desenvolvedor, além dos administradores existentes. Victor confirmou que ele é o responsável. Não foi preciso criar outro papel. Usuários do portfólio podem ter outras funções pelo Business Suite; não conceder Administrador por padrão.
WebApp: entrar em https://v2g-webapp-qa.vercel.app/entrar com acesso próprio de QA para executar a jornada; preparar acesso de revisão dedicado, limitado ao negócio de homologação. Não usar a conta pessoal de Victor, a sessão da Piligrin, compra, cobrança ou papel de operador global como atalho para o revisor. Estado atual da conta de revisão: ainda não provisionado/conferido neste bloco.
Ativos Meta: conta/Página de demonstração legitimamente autorizadas; leitura basta para a etapa de números. Escrita e acesso financeiro não fazem parte deste pacote.
Código: https://github.com/v2gmidia/v2g-deploy-webapp e https://github.com/v2gmidia/backend_v2g . Permissões individuais de repositório não foram auditadas nem alteradas. Pedir somente o acesso necessário para preparar uma revisão de código, sem escrever em main ou publicar por consequência.
Vercel/Easypanel/Supabase: Central pode apoiar diagnósticos sem entregar variáveis, chaves de máquina, Service Role, banco ou tokens. Cauã Carlos não precisa de credenciais de cobrança para App Review. Qualquer permissão adicional deve indicar conta, recurso e finalidade e ser concedida por convite legítimo, nunca pela troca de senha.
Acesso do revisor: validar de uma sessão limpa e sem login pessoal. Guardar credencial exclusiva em canal privado apropriado; não escrever senha neste documento, na planilha, em vídeo, WhatsApp de grupo ou Git. Verificação empresarial, Access Verification/Tech Provider e Advanced Access são conferências separadas; não declarar nenhuma delas aprovada pela leitura do Dúú.

## 5. Passo a passo do responsável

1) Confirmar perfil e entrada no app 1580613430339464. Ler o feedback pelo ID acima e registrar cada exigência em uma lista de correções.
2) Conferir no painel os casos de uso, permissões/níveis atuais, verificação empresarial e Access Verification. Capturar estado/data sem revelar segredos. Não alterar configurações ou solicitar novamente ainda.
3) Fechar com a Central o recorte de permissões sustentado pelo produto. Cada linha precisa de função, endpoint, credencial, dado mostrado, uso permitido, chamada recente e vídeo. Não copiar o pacote de seis permissões de setembro por inércia.
4) Conferir domínio/callback, política de privacidade e instrução de exclusão já publicadas. Registrar URL e resposta; não editar páginas legais neste bloco. Não mudar CNPJ, nome da empresa, callback ou modo do app para contornar reprovação.
5) Preparar o acesso de homologação/revisor e seus ativos legítimos. Central ajuda no vínculo restrito e suporte; dados reais de clientes não entram no material sem necessidade e autorização. Entrar de uma sessão limpa e comprovar o trajeto até a funcionalidade sem checkout, onboarding obrigatório de agência ou dependência do login de Victor.
6) Executar somente a parte de leitura autorizada. Usar o produto, conta e período iguais; registrar sucesso/erro e origem da credencial com valores secretos ocultos. Leituras reais autorizadas podem gerar evidência; mock, replay e comparação local são ensaios e nunca chamadas Meta comprovadas.
7) Para cada escrita ainda necessária, trazer proposta de ensaio isolado e sem veiculação para Victor aprovar. Até lá, não executar nem marcar verde. Se não houver caminho permitido, adiar esse escopo em vez de simular sucesso.
8) Gravar login completo, consentimento e uso/resultado de cada permissão elegível, em 1080p ou melhor, sem áudio, com legendas em inglês na interface em português. Não expor senha, token, documento ou dados pessoais. Separar vídeos por permissão ou informar timestamps inequívocos conforme o formulário atual.
9) Redigir descrição individual por permissão e instrução de teste reproduzível. Explicar a parte servidor-servidor/System User. Nunca afirmar que o token do usuário fez uma operação que saiu da credencial de servidor.
10) Revisar com a Central: acesso limpo, vídeos, matrizes, chamadas e checklist. Entregar a prévia a Victor. Ainda não clicar Solicitar novamente, Enviar para análise, Publicar ou aceitar termos de submissão.
11) Somente após autorização específica de Victor, Cauã Carlos submete pelo app correto, aceita os termos pessoalmente quando aplicável e registra protocolo/data/escopos/versão. Acompanhar respostas novas; não repetir submissões sem mudança ou feedback.

## 6. Roteiro de gravação e texto de apoio

Abertura: mostrar domínio, versão e perfil de homologação. Legenda: V2G provides paid-media management for agencies and direct businesses. Agency clients do not receive direct platform access.
Conexão: entrar na V2G, abrir o anunciante de homologação, conectar Meta, mostrar consentimento completo e retorno ao mesmo negócio. Legenda: The authorized user selects the advertising account and Facebook Page for this advertiser.
Leitura: abrir Início e Anúncios, mesmo período/conta; mostrar valores, gráfico, lacunas e retorno à carteira. Legenda: Metrics are scoped to the authorized advertiser, ad account and selected period. Missing data is not presented as zero.
Credencial de servidor: legenda somente depois da confirmação do caminho ativo: The reporting service uses an authorized system-user credential on the server. End-user application access is checked separately. No token is exposed in the browser.
Páginas: consentimento, lista de Páginas e seleção. Para campos de Página, filmar somente a tela que efetivamente os utiliza. Não afirmar que localização é lida se não houver chamada ativa.
Fechamento: voltar à carteira e demonstrar que outro negócio não é liberado. Não mostrar ações destrutivas, cobrança ou anúncio em veiculação. O fluxo de escrita não foi gravado nem autorizado neste bloco.
Rascunho ads_read: V2G displays advertising performance for an advertiser that the signed-in user is authorized to access. The user selects an ad account and reporting period; the application displays spend, impressions, clicks and available messaging metrics. Server-side business and account authorization prevents cross-advertiser access. The final submission must state the actual Meta credential used by the demonstrated reporting path.
Rascunho pages_show_list: V2G lets an authorized user choose the Facebook Page associated with the advertiser during Meta connection. The Page list is retrieved for that user and the selected Page remains linked to the correct advertiser. Include the complete consent and Page-selection recording.
As descrições de business_management, pages_read_engagement, ads_management e pages_manage_ads só devem ser concluídas após provar os usos correspondentes. Não colar justificativa de uso futuro como se fosse funcionalidade ativa.

## 7. Critério para apresentar e para submeter

Pacote de apoio: documento, código referenciado, feedback, plano, roteiro, matriz e lista de acessos. Isso é a entrega atual.
Pronto para pedir aprovação de submissão: identidade do responsável confirmada, perfil/app corretos, acesso do revisor reproduzível, recorte de permissões fechado, chamadas recentes por escopo, vídeos e descrições reais, verificações do painel conferidas e nenhum bloqueio crítico aberto.
Pronto não significa submetido ou aprovado. Hoje não há vídeos novos, chamada recente por permissão comprovada neste bloco, conta de revisão validada ou autorização de submissão. Estimativa inicial: 1–2 dias técnicos após acessos e recorte confirmados, mais eventuais correções; tempo de análise Meta externo. Trabalho de Cauã Carlos deve voltar para revisão antes de enviar.
Nenhuma solicitação adicional a Elizabeth. Cadastro do Matheus aguarda disponibilidade; App Review não depende dessa compra. Cobranças e envios automáticos permanecem desligados.

## 8. Fontes e links de trabalho

QA, login: https://v2g-webapp-qa.vercel.app/entrar
Produção, referência de produto: https://app.v2gmidia.com.br/inicio . Não gravar usando a sessão pessoal de Victor ou a carteira real de outro cliente como atalho.

Documento de operação Meta já existente, com FigJam/Figma vinculado: https://docs.google.com/document/d/1NY8Zz5fSCamsTtTnIifziP2MH_S8SWBGqYKIST0u2jo/edit
Plano de novembro: https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit
App: https://developers.facebook.com/apps/1580613430339464/
Feedback: https://developers.facebook.com/apps/1580613430339464/app-review/submissions/feedback/?submission_id=1602738544793619
Funções: https://developers.facebook.com/apps/1580613430339464/roles/roles/?business_id=1014960154276237
Guia oficial de submissão consultado em 25/11: https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review/submission-guide
Access Verification/Tech Providers: https://developers.facebook.com/docs/development/release/tech-providers/
WebApp fonte inspecionada: candidata oficial registrada em 3f19ee1, sem alteração de produto neste bloco. Backend: inspeção estática da cópia local src/api/anuncios_leitura.py, src/meta/graph.py, src/meta/factory.py; não é auditoria integral de equivalência com o contêiner ativo.
O roteiro docs/estado/roteiro-app-review-video.md, de setembro, é referência histórica. O presente pacote substitui suas instruções de execução para esta preparação, sem apagar o arquivo anterior.
