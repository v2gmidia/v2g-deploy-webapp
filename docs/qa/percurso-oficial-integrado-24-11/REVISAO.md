# Pacote integrado para a versão oficial: revisão antes de implementar/aplicar

24/11/2026, Brasília. **Mapeamento concluído; pacote ainda não instalável.** Não houve publicação, migração, alteração de configuração, cobrança, mensagem ou Git de escrita. Esta revisão não abre vendas.

Victor pediu preparar a integração oficial e mostrar o que falta antes de aplicar. Esta pasta reúne a base verificável, as diferenças, as condições de aceite e a ordem da preparação. A cópia local `C:/Users/victo/v2g-deploy/webapp-percurso-oficial-local-24-11` é somente a base oficial para comparação, não a integração pronta. Não publicar essa pasta.

## O que entra no pacote pretendido

| Trecho | Comportamento pretendido na versão oficial fechada |
|---|---|
| LP e entrada direta | Preservar dados originais/corrigidos e as unidades nominais; manter compra pública fechada. Nenhuma nova mudança na LP é incluída por inferência. |
| Cadastro | Identidade confirmada antes do contrato; o cadastro isolado não vincula anunciante, não herda carteira por e-mail e não concede papel interno. |
| Retomada | Titular confirmado retoma o mesmo contrato após expirar o rascunho, sem renovar prazo nem criar outro pedido. |
| Contrato e calendário | Agência mensal: documento versionado, unidades e preço canônicos, primeiro vencimento combinado, próximo ciclo, prova de assinatura externa conferida por operador legítimo. |
| Checkout e retorno | Mesmo pedido em todas as etapas, inclusive 3DS. Assinatura e data divergentes impedem provedor; o retorno bancário não comprova pagamento. |
| Pagamento e mensagens | Confirmação canônica, repetição sem segundo efeito, duas filas preparadas; processamento, recorrência e transporte real permanecem OFF. |
| Acesso | Unidade paga no ciclo vigente e destino nominal exato; agência recebe carteira, anunciante de outra agência não aparece. Cliente da agência não recebe login automático. |
| Gestor | Projeção de leitura com agência/anunciante/responsável/onboarding/conta; sem atribuição, tarefa persistente ou aviso WhatsApp automático. |

O contrato novo ensaiado cobre agência/mensal/cartão. Não estender automaticamente suas condições a cliente direto, Pix anual ou contratos históricos. Esses caminhos permanecem fechados até sua revisão específica; acessos históricos existentes devem continuar funcionando.

## Achado que muda a preparação

**Banco e fonte Git oficial não estão no mesmo estágio comercial.**

1. A Vercel aponta `app.v2gmidia.com.br` para `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`, READY, fonte Git, commit `186a68bad5335af2d02e836e6c3bd3a3f0e1bcc0`. A árvore desse objeto Git foi extraída somente para leitura, sem usar a pasta em andamento como base: **620 fontes de produto**. Manifesto: `base-oficial.json`.
2. Comparada com o pacote oficial de 17/11, documentado em `../comercial-oficial-publicacao-fechada-v1/README.md`, essa árvore tem **43 arquivos ausentes, 24 com conteúdo diferente, 541 idênticos e 55 diferentes apenas em final de linha**. Dentro do recorte comercial definido no gerador: **41 ausentes e 9 diferentes**. Isso mede fontes, não perda de dados. Lista exata: `reconciliacao-fontes.json`. Não atribuir todos os 24 diferentes a defeito: parte pode ser evolução legítima a preservar.
3. Exemplos ausentes na árvore Git: `lib/contratacao/ambiente-comercial-oficial-v1.ts`, `schema-comercial-oficial-v1.ts`, `checkout-contexto-v1-servidor.ts`, `app/api/comercial/entrada/route.ts`, `app/contratar/finalizar/page.tsx` e `app/(public)/preparar-acesso/page.tsx`.
4. O banco oficial `ushccxpoxjikzqnwhgfd` foi consultado em transação somente leitura: `comercial_oficial_schema_v1()` devolve **1**; contexto, unidades, cobertura nominal, ciclos e filas já existem. Portanto, não reinstalar o SQL comercial de 17/11 como se tudo faltasse.
5. Faltam as quatro estruturas novas do cadastro/contrato, tanto com os nomes QA quanto com os nomes oficiais propostos abaixo. A função Auth oficial tem corpo diferente da base esperada pelo SQL QA. **Copiar o SQL QA literalmente deve abortar; remover a proteção de versão não é solução.**

Limite da origem: o conector Vercel não disponibilizou a árvore nem o conteúdo direto dos arquivos deste deployment Git. A comparação usa o commit declarado nos metadados e o objeto Git local correspondente. Não foi refeito o percurso autenticado de produção e esta revisão não afirma uma regressão visual nova ou a data exata em que cada arquivo deixou a composição. Antes da composição final, reconfirmar alias/commit e resolver qualquer divergência de fonte.

## Banco: reaproveitar o instalado e adaptar somente o complemento

| Complemento QA | Nome oficial proposto, ainda inexistente | Regra a preservar |
|---|---|---|
| `commercial_precontract_registrations_qa` | `commercial_precontract_registrations_v1` | Reserva de identidade/snapshot, confirmação e negação durável do claim automático. |
| `commercial_contract_enrollments_qa` | `commercial_contract_enrollments_v1` | Matrícula documental ligada ao mesmo pedido e titular. |
| `commercial_contract_versions_qa` | `commercial_contract_versions_v1` | Versões imutáveis; documento/PDF não reciclável para outro pedido. |
| `commercial_contract_reservations_qa` | `commercial_contract_reservations_v1` | Calendário e versão reservados atomicamente antes do provedor. |

São nomes de proposta, não migration criada nem aplicada. O esquema final também precisa portar as funções/guardas de reserva, cadastro, assinatura e readiness. Não estimar somente pelo número de tabelas.

Corpos atuais verificados por MD5 em `pg_proc`: `private.handle_new_user()` = `f26441e373529ce216217dbefad1c52c`; `public.claim_businesses()` = `1ac275064985819bdb761f76dbdbdfa3`. O SQL QA espera `handle_new_user` = `9cd44dfd3fc2d20b02f9a75649dde656`. Preservar proprietário, ACL, `search_path`, atributo de segurança e o comportamento de cadastro legado; adicionar somente a negação documentada. Não usar `user_metadata` para conceder acesso.

## O que falta antes de solicitar aplicação fechada

| Ordem | Responsável | Trabalho | Prova de término |
|---|---|---|---|
| 1 | Central | Reconciliar o comercial oficial anterior com o Git atual, preservando as mudanças atuais de produto e os consumidores de acesso. | Candidata isolada, diferenças revisadas arquivo por arquivo; alterações fora do comercial justificadas ou ausentes. |
| 2 | Central | Portar cadastro/contrato e as 12 alterações da integração QA para os adaptadores oficiais; separar confirmação de identidade de ativação financeira. | Sem dependência acidental de hostname/ref/piloto/tabelas QA; domínio oficial em confirmação, recuperação, 3DS e acesso. Tudo OFF por padrão. |
| 3 | Central | Preparar SQL aditivo oficial sobre o Auth real, proteção de versão e retorno conservador. | Ensaio local preserva linhas/ACL/trigger; RLS e acesso negado a outros compradores/anon; aborta se a base mudar. Não copiar fixtures. |
| 4 | Central | Testar a composição oficial completa e compilar isoladamente, com Auth/Asaas/Resend falsos e sem credenciais. | Casos abaixo aprovados, patch reproduzível e manifesto final; nenhum provedor externo chamado. |
| 5 | Central / Victor | Apresentar o delta final, backup previsto, restauração e sequência fechada. | Revisão antes de nova autorização de aplicação; nenhum controle financeiro/envio será ligado como consequência. |

**Esta rodada encerra o mapeamento pedido, não declara as ordens 1–4 implementadas.** Os 64 testes QA anteriores pertencem a outra composição. Nenhum teste funcional/build da candidata oficial integrada inexistente foi declarado aprovado. A verificação desta pasta valida fontes e consistência do pacote de revisão, não substitui aqueles testes.

## Casos obrigatórios da futura candidata oficial

- Cadastro novo confirmado sem anunciante nem papel interno; troca de e-mail/sessão/contexto negada; claim antigo preservado para quem não pertence ao pré-contrato.
- Cadastro já confirmado retoma o mesmo documento após expiração; outra pessoa e documento ambíguo são negados; prazo não é renovado.
- Documento/preço/unidades/titular/hash/poderes/data divergentes impedem checkout; proposta sem assinatura não chama provedor.
- Mesmo pedido no retorno 3DS, espera e acesso; assinatura com primeiro ciclo repetido, timeout e evento repetido não duplicam cobrança/recorrência/filas.
- E-mails OFF não fazem transporte; uma simulação de mensagem não é entrega em caixa real; destinatário interno permanece o confirmado por Victor.
- Acesso exato por unidade paga e ciclo vigente; cancelamento/estorno/falta de destino não viram implantação concluída; outro anunciante/agência não herda acesso.
- Fila do gestor é pessoal e somente leitura, inclui sem responsável, falha de consulta não vira vazio bem-sucedido; comprador nunca abre a mesa interna.
- Piligrin → Dúú → carteira e acessos históricos continuam válidos; páginas legais, Meta, verba, produção e LP não mudam no ensaio.

## O que depende de pessoas, separado da instalação fechada

**Não é necessário trazer Matheus, pagar ou pedir novos dados a Victor para continuar a preparação técnica local.**

Antes da primeira contratação válida: documentos atuais da contratada V2G, poderes dos representantes, instrumento e assinaturas reais, data combinada com comprador, qualificação e unidades reais. A revisão favorável da minuta relatada por Victor está preservada; não pedir nova aprovação genérica nem tratá-la como assinatura.

Fiscal: Gabriel deve abrir o canal legítimo da contabilidade da V2G, disponibilizar ficha/documentos e indicar emissor. Contabilidade responde F1–F6, incluindo ciclo iniciado no dia 15, competência e tratamento de cancelamento. A conta Contabilizei disponível era da Piligrin e não atende essa pendência. Detalhes: `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/fechamento-contrato-fiscal-23-11/PENDENCIAS-VICTOR-GABRIEL.md`.

Essas dependências não impedem preparar/testar a versão fechada. Impedem prometer operação comercial/fiscal completa. Não há NFS-e, assinatura eletrônica, atribuição de gestor ou WhatsApp ao Cauã automáticos neste pacote.

## Aplicação e retorno futuros

1. Reconfirmar projeto/alias/fontes/configuração e schema no momento da autorização. Se mudaram, reconciliar antes.
2. Capturar backup privado novo do escopo e metadados/ACL/trigger, provar restauração local e preservação; nenhum dado privado no pacote/deployment.
3. Aplicar somente o complemento aditivo aprovado, com guardas transacionais; preservar pedidos, unidades, negócios, vínculos e acessos anteriores.
4. Publicar somente o manifesto oficial revisto, com cadastros/envios/compras/processamento/recorrência ainda OFF; conferir recusa pública e leituras legítimas.
5. Se houver falha, conservar controles OFF, voltar ao deployment anterior e manter registros imutáveis. Não apagar Auth, contrato, pedido ou fila nem desfazer negação de acesso já necessária. O SQL de retorno deve ser ensaiado antes da instalação; ainda não foi escrito/testado para esta versão.
6. Abrir vendas e fazer contratação válida somente em decisão própria, com limites, acompanhamento e prova de recebimento/acesso. Não será consequência da instalação fechada.

## Evidências e fontes

- `base-oficial.json`: 620 hashes do objeto Git declarado pela publicação oficial atual.
- `reconciliacao-fontes.json`: comparação de conteúdo com as 663 fontes do pacote anterior, incluindo distinção LF/CRLF.
- `estado-observado.json`: somente IDs, controles não secretos OFF e resultados do catálogo; sem dados de compradores ou credenciais.
- `preflight-somente-leitura.sql`: consulta de catálogo para repetir apenas quando houver nova composição/autorização ou mudança concreta.
- `verificar-pacote.py` e `resultado-verificacao.json`: integridade offline e limites do pacote de revisão.
- QA publicada: `../../estado/n26-percurso-comercial-publicado-qa-24-11.md`. Suas 695 fontes foram verificadas sem alteração; provas QA não promovidas a prova oficial.
- Autenticação usada no desenho: [Supabase getUser](https://supabase.com/docs/reference/javascript/auth-getuser). Conferir usuário no servidor; UUID/link/cookie não substituem titular confirmado.

## Continuação autorizada em 24/11

O mapeamento acima foi depois implementado/testado somente na candidata oficial local `C:/Users/victo/v2g-deploy/webapp-percurso-oficial-local-24-11`. A revisão atual é `docs/qa/percurso-oficial-integrado-v1/REVISAO.md` nessa candidata: reconciliação sem conflitos, cadastro/contrato oficiais, SQL integrado atômico e retorno,39 testes finais e build aprovados,681 fontes seladas e patch reproduzido. Nada aplicado/publicado remotamente. Esta seção preserva o mapeamento anterior como histórico; não usar seu estado inicial como estado atual da implementação. Checkpoint: `../../estado/n26-percurso-oficial-implementado-local-24-11.md`.
