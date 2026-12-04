# Percurso integrado publicado e conferido — somente QA

24/11/2026, Brasília. Victor autorizou revisar/publicar o pacote integrado na QA e validar cadastro→contrato→pagamento simulado→acesso→fila, mantendo efeitos financeiros/envios reais OFF e produção preservada.

## Publicação

Projeto isolado `v2g-webapp-qa` (`prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`), deployment `dpl_5uueD43HupvVzvjkCgT8hTXorC64` READY e alias `https://v2g-webapp-qa.vercel.app` conferido no mesmo ID. Pacote de695 fontes:12 alterações enviadas por digest,683 fontes anteriores preservadas sobre `dpl_8y2jQoxhtS1P9vb2igYSqY5grgAK`. Sem Git de escrita ou nova migration. O alvo chamado production na API pertence exclusivamente ao projeto isolado da QA.

Revisão de titular/e-mail confirmado, snapshots/unidades, assinatura/calendário, referência do pedido, deduplicação e fila pessoal. Hashes locais congelados sem divergência. Os64 testes/tipos/build da revisão anterior pertencem às mesmas fontes; neste turno foram repetidos somente os3 testes do percurso integrado por causa da publicação. Todos passaram; não somar64+3 como casos distintos.

## Conferência autenticada na publicação

- Chrome, sessão legítima do comprador QA existente: endereço expirado de cadastro retornou ao contrato `a9d5bbc1-ebd1-4e00-933a-ed88618bdfb6`, com agência/anunciante fictícios corretos. E-mail confirmado já existia; não foi refeito cadastro nem enviado e-mail.
- Contrato permanece em preparação, sem versão assinada. Não inventada assinatura para exibir o botão de pagamento.
- Finalização consultada pela referência exata foi negada com404. Diagnóstico: `V2G_COMMERCIAL_QA_PILOT_MODE=closed` preservado; `politicaPilotoNotaQa`/`autorizarPilotoNotaQa` fecham a leitura do checkout nesse modo. Não desligar a trava para obter um verde. Isso não comprova checkout positivo pelo navegador.
- Acesso a anunciantes permaneceu bloqueado. Tentativa de abrir `/gestor` como comprador retornou a `/acesso-pendente`, sem carteira interna exposta.
- Navegador interno, sessão legítima do operador: `/gestor` abriu a nova seção “Implantação dos novos clientes”, sem falha de consulta. Lista vazia confere com zero pedidos do contexto comercial em payment_approved na QA. Não atribuída conta ao Cauã, nem exercitada a sessão pessoal dele.

## Pagamento simulado e limites

Prova positiva completa executada em banco local descartável com as fontes publicadas, SQLs existentes e Auth/Asaas/Resend fictícios: comprador novo→confirmação simulada→contrato/prova fictícia→contexto expirado→checkout→um pagamento simulado→recibo canônico→assinatura mensal simulada→duas filas/transporte fictício deduplicado→destino exato→acesso nominal→onboarding por snapshot de fixture→fila do gestor. Outro comprador e ciclo estornado/sem pagamento não recebem o mesmo resultado.

Não foi criada cobrança nem assinatura externa. Não foi alterado o pedido remoto para fingir pagamento, contrato ou acesso. Não houve entrega real de e-mail. A prova positiva paga é isolada; a publicação remota foi conferida nas etapas de leitura/recusa/retomada/fila vazia. Não declarar primeira compra válida, onboarding novamente preenchido pelo navegador ou OAuthMeta comprovados por este bloco.

## Preservação

Oito controles de cadastro com envio/checkout/financeiro/recorrência/mensagens permaneceram OFF. Quatro controles de preparação documental/entrada/mesa permaneceram ON. Nenhuma configuração alterada; piloto closed preservado. Antes/depois iguais nas contagens verificadas:25 pedidos,23 unidades,0 vínculos nominais,0 versões documentais QA,26 eventos,6 filas de comprador e0 filas internas,3 responsáveis e6 tarefas. Pedido alvo segue awaiting_payment, mesmo titular, sem cobrança, assinatura ou negócio vinculado. Metadados do escopo verificado preservados; não equivale a uma auditoria integral de todas as linhas da base.

Produção permanece READY em `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`, mesmo ID do início. Backend, LP, Meta, permissões e credenciais não foram modificados.

## Encerramento e próxima ação

Bloco de publicação/conferência QA encerrado nos limites acima. Próximo bloco técnico: preparar a versão oficial fechada desta integração, com adaptadores/estruturas oficiais e revisão própria; não copiar as guardas/tabelas QA por inferência nem abrir vendas por consequência. Fiscal V2G segue com Gabriel/contabilidade; documento/poderes/assinatura da contratação válida e primeira compra real continuam separados. Comercial permanece Em andamento.

Evidências na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/percurso-completo-comercial-24-11`: `manifesto-publicacao.json`, `resultado-publicacao.json`, `fila-publicada-final-qa.jpg`. Captura real da fila em painel estreito; a primeira captura mostrava só o cabeçalho e foi substituída pela captura final da seção. Nenhuma simulação foi apresentada como dado remoto real.
