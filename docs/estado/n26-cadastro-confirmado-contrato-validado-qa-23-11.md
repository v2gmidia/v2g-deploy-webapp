# Cadastro confirmado e contrato pendente validado — QA — 23/11/2026

## Resultado

Bloco autorizado encerrado: comprador novo criou a senha, confirmou o e-mail e entrou legitimamente na QA. A Central avançou até **Preparação do contrato**, sem assinatura, pagamento ou liberação de anunciantes. Não é uma contratação paga nem um contrato pronto/assinado.

## Evidências

- Projeto Supabase QA: `zskpijnqgkqwxksqmzmf`; alias WebApp `https://v2g-webapp-qa.vercel.app`.
- Comprador controlado: `victor.cabral+qa-cadastro-20261123b@v2gmidia.com.br`; Auth/perfil `61b586c9-600e-4a84-bf45-ef2e388f40c3`.
- Mensagem encontrada por consulta delimitada de destinatário/assunto/data no Gmail: ID `1a20adf601494da6`. Corpo, link, código e token não lidos.
- Auth criado em 24/11 00:05:37 UTC; e-mail confirmado em 00:05:59 UTC (23/11 21:05:37 e 21:05:59 Brasília).
- Contexto canônico `194531b0-760a-4d7c-b141-49b709a81697`; dados e destinatário conferem. Continuação feita enquanto válido.
- Registro vinculado ao perfil em 00:09:41 UTC (23/11 21:09:41 Brasília). O campo `signup_state` permanece `confirmation_requested`; a confirmação é comprovada pelo timestamp real de Auth e pelo registro de continuação, não por inferência desse estado.
- Pedido interno pendente `a9d5bbc1-ebd1-4e00-933a-ed88618bdfb6`: `awaiting_payment`, uma unidade e uma inscrição contratual, titular correto, sem business_id, sem cliente/cobrança/assinatura Asaas e sem início de checkout/pagamento.
- Tela Chrome autenticada: “Seu contrato”, “Agência FICTÍCIA — nova tentativa QA”, “Anunciante FICTÍCIO — nova tentativa QA”, “Preparação do contrato”. Documento e calendário ainda precisam ser conferidos pela equipe. Sem versão/reserva/documento contratual ou assinatura.
- Tela deixada aberta para Victor no Chrome: contrato pendente do próprio comprador.

## Isolamento e preservação

O Chrome inicialmente estava em outro cadastro de teste e apresentou tela 404 ao continuar. A Central encerrou essa sessão pelo fluxo normal; Victor entrou privadamente com a senha do comprador novo. Foi uma proteção correta de identidade, não correção de código.

Na sessão correta, `/inicio` levou a `/acesso-pendente`, sem dados de anunciantes. Abrir o contrato conhecido de outro comprador (`21e0f3a2-2112-47b0-a965-d992ce4e6d04`) mostrou tela 404, sem seus dados. Trata-se da tela observada, não de afirmação sobre status HTTP de resposta transmitida progressivamente.

Consultas de leitura: zero negócios próprios, memberships e liberações legadas/históricas/nominais para o comprador; papel `operador` ausente. Quatorze tabelas protegidas mantêm contagem e fingerprint idênticos ao baseline, inclusive os seis registros antigos do outbox de pagamentos. Evidência comparativa em `preservacao-depois.json`.

A tentativa anterior `446be5da-5d3f-4dad-8343-7520c67cb517` permanece preservada; não foi apagada, resetada ou reenviada. O pedido pendente novo é esperado e não é uma cobrança.

## Fechamento do envio excepcional

Desligado `V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_QA_ENABLED`. Republicada a mesma versão já existente no projeto **isolado de QA** `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`: origem `dpl_CWTUZBqrt8f74biTPKg9fNDRTyeV`, resultado `dpl_48NTvSLqrPB6QjP5aNBDidgdG53k`, READY e alias QA conferido. Nenhum código novo.

Oito controles relidos false: Auth excepcional, recorrência comercial, checkout comercial, disparo comercial, financeiro, e-mail de pagamento, checkout público e API de checkout. O rótulo Production nesse projeto Vercel é seu destino isolado de QA, não o produto oficial.

## Limites e próximo passo

Provado: cadastro real → recebimento/confirmacão do e-mail → sessão correta → preparação do contrato, com isolamento. Não provado neste bloco: documento final, calendário específico, assinatura, pagamento, entrega comercial após pagamento ou acesso a anunciante.

Próxima ação: Central preparar/conferir documento e calendário desta contratação de teste em novo bloco autorizado. Victor revisa o resultado antes de qualquer assinatura ou ativação comercial. A redação antiga da tela de acesso pendente ainda menciona o percurso anterior; fica registrada como revisão futura de UX, sem alteração neste bloco.

Sem produção, migração, cobrança, anunciante liberado, anúncio publicado ou Git de escrita. Nenhum novo teste local/build repetido, pois o código não mudou.
