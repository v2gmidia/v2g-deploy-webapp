# Posicionamento, Google, escala e 2027 — 25/11/2026

## Direção executada na coordenação

Victor autorizou reconciliar RevOps V0 e preparar linha de tempo só QA, preservando IDs/dados, sem migration, cobrança, envios ou produção. Também alterou o calendário: **26–27/11 100% posicionamento**, depois **Google real** com a frente de automações, depois entrada fácil das agências e capacidade do gestor. **Desde 14/12, planejar 2027 inteiro**: aquisição/CAC/tráfego, entradas/receita/custos/caixa, equipe/capacidade, eventos/prospecção e calendário anual.

A direção foi registrada em `docs/decisoes.md` e `docs/handoffs/posicionamento-google-escala-2027-revops-r1-25-11.md`, sem reescrever contratos aceitos ou tratar vagas como prontas. CRM comercial/atendimento entra no desenho posterior de escala; R1 não cria outro CRM nem sincroniza sistemas.

## Calendário único verificado

Planilha existente: https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit#gid=2026120101 . Mesma aba **Dezembro | Agências**, ID `2026120101`; nenhuma nova planilha.

- Tabela nativa existente `PlanoDezembro2026`, ID `280482828`, estendida de A6:G27 para **A6:G34**. Agora 28 entregas: originais preservadas por ID e sete acrescentadas (R1, capacidade, desenho CRM e quatro frentes Y27). Sete linhas inseridas depois da tabela antiga; rodapés/mesclas deslocados, sem apagar notas/histórico.
- Estados nativos preservados: Planejado, Em andamento, Bloqueado, Local, QA e Produção. Releitura conferiu **212 células de valores/notas**, zero divergências, e metadados finais da tabela. Nenhuma entrega antiga elevada para concluída.
- Posicionamento é a primeira linha, 26–27/11 exclusivo; Google é a prioridade técnica seguinte, com janela-alvo condicionada. Regras/UX/vagas não ocupam mais os dois dias de posicionamento. Aquisição/orçamento/equipe/eventos Y27 são P0 desde 14/12 e estão destacados; DEC-20 consolida o plano e janeiro em 28–30/12.
- Compra válida, lotes e regressão permanecem pendentes em faixa operacional, sem ocupar 14–23/12 como pauta principal. Não atribuir data fictícia à disponibilidade do comprador, contabilidade ou Meta.
- Visão geral e Próximos passos receberam a mesma ordem. Histórico de novembro continua preservado. Inspeção nativa Chrome a 100% conferiu topo/primeiras prioridades, bloco anual e as outras duas abas alteradas; tabela larga conserva rolagem horizontal. Células/notas foram relidas integralmente.
- Prova: `docs/qa/posicionamento-google-2027-25-11/calendario-verificado.json`.

## Chats acionados e limites

Mensagens entregues pela ferramenta do aplicativo aos dez chats pertinentes: REVOPS, LP, Processo comercial, Conteúdo Instagram, automações Meta/Google, CENTRAL GERAL, Supergestor Cauã, UI/UX, FINANCEIRO e Consultor eventos. Não foram criados chats ou automações novas. Cada recorte preserva o dono e proíbe duplicar a implementação; Finance/Eventos receberam contexto para planejamento futuro, sem transações/inscrições/contato externo.

Processo comercial confirmou incorporação no processo/ICP e ajuste dos AGENTS global/WebApp/backend, distinguindo oferta vigente e vagas em desenho. Essas edições pertencem à outra frente e não foram refeitas ou revertidas aqui. Conteúdo confirmou foco e limites de publicação.

Google confirmou leitura da base: coletor reaproveitável; QA sem execuções Google/vínculo Fleetlink localizado na consulta dessa frente. Isso **não prova ausência de acesso externo à Fleetlink**. Leitura Google real ainda não validada; próxima prova precisa de customer autorizado e vínculo exato. Nenhuma coleta concorrente da Central.

REVOPS confirmou início do R1 na candidata `C:/Users/victo/v2g-deploy/webapp-revops-r1-local-25-11`, sem `.git`, `.env*`, dependências ou builds copiados. Estado nesse ponto: **em implementação local**, ainda sem aceite/testes finais. A Central acompanha até o resultado; não declarar QA publicada. Atualização final desta entrega será registrada após evidência do pacote.

Nenhuma migração, cobrança, envio, anúncio/verba, permissão, publicação ou produção foi alterada por esta coordenação. Computador local precisa estar disponível para trabalho/teste; notebook fechado/desligado não tem execução garantida. Não foi criada recorrência.

## Fechamento R1 — candidata local pronta para revisão

A frente REVOPS concluiu a candidata isolada. A Central revisou a projeção e pediu correções para promoção financeira indevida por relato/inferência/revisão rejeitada, ordenação de timestamps com offsets e colisões de referências. Os registros continuam auditáveis; somente fatos da fonte aceitos, com datas válidas, promovem estado comprovado. A autoridade da fonte ainda depende do futuro adapter canônico.

Provas finais na candidata: 18/18 testes R1, 16/16 legados, tipagem e build de 54 páginas aprovados. A Central abriu no Chrome `/exemplo/revops-r1` e `?estado=indisponivel` em `http://127.0.0.1:3018`, conferindo organização visual, evidências, separação de confirmação/conciliação e ausência explícita de fontes. Prévia usa somente fixtures fictícias e configuração loopback; não consulta serviço real, não autentica usuário e não concede acesso.

Limite: **Local**, sem adapter conectado às fontes canônicas, sem QA remota publicada e sem port ao checkout ativo. Próxima ação: Victor revisa o contrato/prévia; REVOPS prepara depois o adapter com fontes e IDs exatos dentro de escopo próprio. Não é outro CRM nem prova de jornada financeira real.

A linha R1-REV da mesma planilha foi atualizada em C22/F22/G22 e relida: estado **Local**, evidências e próximo passo explícitos, notas anteriores e formato preservados. Evidência técnica: `C:/Users/victo/v2g-deploy/webapp-revops-r1-local-25-11/docs/estado/n26-revops-r1-local-qa-25-11.md`. Não houve mudança em migrações, dados reais, cobranças, envios ou produção.
