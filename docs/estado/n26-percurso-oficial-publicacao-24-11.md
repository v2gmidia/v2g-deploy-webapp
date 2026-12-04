# Percurso comercial oficial: instalação em produção

24/11/2026, Brasília. Bloco autorizado por Victor para revisar, capturar backup privado, conferir recuperação, aplicar e publicar a versão oficial fechada.

## 0. Estado e próximo passo

**Banco aplicado, WebApp publicado e domínio oficial conferido: bloco de instalação fechada concluído.** Cobranças e envios permanecem desligados. Não há primeira contratação válida comprovada por este bloco.

A primeira publicação compilou, mas a Vercel recusou criar as funções por limitação temporária. Uma única nova tentativa do mesmo pacote terminouREADY. Não houve mudança de arquitetura, plano, permissões ou controles para contornar o limite. A falha foi registrada, sem repetição indefinida.

## Fonte e preservação

Candidata: `C:/Users/victo/v2g-deploy/webapp-percurso-oficial-local-24-11`.
Revisão: `docs/qa/percurso-oficial-integrado-v1/REVISAO.md` na candidata.

Produção reconfirmada antes da mudança: `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`, commit `186a68bad5335af2d02e836e6c3bd3a3f0e1bcc0`. Conferidos os681 hashes do manifesto;94 arquivos diferentes da base. Nenhum commit, push ou merge realizado. Outros checkouts, LP e backend FastAPI não foram modificados/publicados neste bloco.

Backup privado atualizado em `C:/Users/victo/.codex/private-backups/v2g/2026-11-24-percurso-oficial-producao`, com ACL Windows restrita. Metadados de63 tabelas públicas, funções selecionadas, colunas, constraints, índices, políticas, ACL e triggers; dados de30 tabelas do escopo,42 linhas. Sem cópia de linhas Auth, senhas, chaves ou tokens Meta. Não equivale ao backup integral da plataforma nem de Storage.

Recuperação local PGlite: estrutura e dados reais do escopo restaurados com os mesmos checksums; dependências Auth/Meta representadas por stubs explícitos de IDs. Aplicação exata do SQL com travas de preservação e retorno conservador ensaiados;42 linhas preservadas em ambas as etapas. Não foi feita restauração sobre produção.

## Banco oficial

Projeto confirmado: `ushccxpoxjikzqnwhgfd`, V2G-SITE.
Migration aplicada: `20261125011716_percurso_comercial_oficial_fechado_v1`.
SHA256 do artefato SQL revisado: `86f06e85fe1b93bd30658cfa65e11231a6097d9a4963aa28f5ff626063da963d`.

Instalação atômica com timeout de locks e guarda de contagens/checksums do escopo. Quatro tabelas novas de cadastro, matrícula, versões e reserva de contrato. Nenhum pedido, cliente, contrato, pagamento ou outbox foi criado pela aplicação.

Conferência imediatamente após aplicar: **63/63 tabelas anteriores com os mesmos totais e checksums**. Atributos/ACL de74 funções existentes preservados após normalizar a representação dos arrays do conector. Somente os três corpos previstos mudaram: Auth, claim e readiness. As12 funções novas negam execução a anon/authenticated; quatro tabelas novas têm RLS e nenhum acesso direto desses papéis. Readiness comercial=1; precontrato=`v2g.precontrato.oficial.v1`.

O advisor retornou o informativo `rls_enabled_no_policy` no novo escopo, coerente com tabelas fechadas a compradores e usadas somente pelo servidor. Não adicionar políticas públicas para eliminar esse aviso. Referência: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy.

## Publicação e travas

Tentativa1: `dpl_Ba1pMDHfep961NA16a7PMgYocpxW`, compilação aprovada, ERROR na criação de funções: throttling temporário da Vercel. A árvore da fonte reconheceu681 arquivos;521 hashes disponíveis na resposta parcial conferiram,160 omitidos pelo conector. Não afirmar que os681 foram lidos remotamente.

Tentativa2: **`dpl_CxUhfcrtN4bPEMW45tjCVdt1n2rm`, READY**, mesmo snapshot por redeploy, sem alterar arquivos/configuração. Consulta independente de `app.v2gmidia.com.br` retornou esse mesmo deploymentREADY, com o alias oficial e `v2g-deploy-webapp.vercel.app`. Não foi necessário atribuir alias manualmente.

Nove controles oficiais existentes relidos explicitamentefalse também depois da publicação; os três novos controles de cadastro/contrato/envio Auth estão ausentes e sãoOFF por padrão. Nenhuma variável foi salva ou ligada. Chrome confirmou404 visível em `/contratar` e `/contratar/cadastro`. Os GETs de verificação retornaramHTTP200 com o shell de streaming do Next; isso sozinho não prova que a página está aberta: a renderização real fechada foi conferida no navegador. Não confundir instalação fechada com abertura de vendas. Não houve cobrança, envio, anúncio, assinatura ou chamada financeira real.

## Provas e limites

A revisão local anterior já tinha39 testes e build aprovados; não foram somados testes antigos nem repetida a mesma suíte sem mudança de produto. A nova prova foi a recuperação dos dados atuais e o SQL efetivamente aplicado.

Após instalar o banco, a sessão já existente no Chrome abriu Piligrin → Dúú → Criativos → carteira na versão anterior ainda servida pelo domínio. O resumo de01–24/11 mostrou R$1.177,11,1.800 cliques,97.705 impressões e374 conversas. Essa primeira leitura comprovou preservação depois da migração.

**Após o alias passar à nova versão**, a página foi recarregada e o percurso repetido pela sessão legítima: carteira Piligrin → aplicativo Dúú → números/gráfico → Criativos → carteira. Resumo01–24/11: R$1.177,20,1.800 cliques,97.716 impressões,374 conversas,10 campanhas. Conta `act_1165478988908157`, tetoR$3mil e regiãoTodo o estado do Rio de Janeiro preservados. Valores mudaram entre consultas por leitura corrente; não se afirmou igualdade entre momentos diferentes ou nova comparação direta com a BM.

O gráfico e a tabela diária abriram:01–23/11 possuem valores;24/11 apareceNão medido na série diária, preservando a lacuna. Não inventar valor diário para igualar o total corrente. Biblioteca continua vazia como antes, sem envio de imagem. A sessão permanece na carteira para Victor.

Isolamento novo: negação direta no banco oficial, atributos/ACL preservados e casos locais de titular/pedido/ciclo diferentes. Na versão publicada, um ID de negócio existente fora do vínculo da Piligrin retornouCliente indisponível, sem dados desse negócio; `/pedidos` pela mesma sessão da agência retornouà carteira e não exibiu a área do operador. Não foi forjada sessão produtiva nem inserido pedido fictício para demonstrar caminho positivo. Não foi feita conferência positiva de Pedidos por sessão de operador neste bloco. Prova de compra, e-mail recebido, assinatura e novo acesso reais continuam fora desta instalação fechada.

## Continuidade

Publicação acompanhada atéREADY e alias validado. Antes de outro push automático da main, incorporar o pacote reconciliado ao Git: a publicação por pacote não resolve a diferença da fonte Git. Fiscal V2G com Gabriel, qualificação/poderes, assinaturas e data real da primeira contratação permanecem separados; não reutilizar a contabilidade da Piligrin nem fixtures como dados válidos. Abertura e prova real exigem novo bloco de ativação, preservando a diferença entre instalado, habilitado e efetivamente comprovado.

Plano existente atualizado em Próximos passos!H9, preservando nota histórica, formato, tabela, validações e estado Em andamento. A renderização nativa em100% mostrou o resumo novo longo demais para a altura existente; somente o texto foi encurtado, sem redimensionar linhas/colunas ou alterar vizinhos. Segunda inspeção nativa confirmou a última linha dentro da célula; releitura do conector confirmou texto final, nota preservada e formato sem alteração.
