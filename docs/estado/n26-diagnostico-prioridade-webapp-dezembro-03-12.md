# Diagnóstico da prioridade WebApp de dezembro — 03/12/2026

## Resultado

Não encontrei uma tarefa de implementação WebApp de maior prioridade que esteja liberada e desbloqueada neste momento. A primeira prioridade do calendário é compartilhada com a frente de Automações Google, e a prova que a conclui exige autorização e leitura real de contas. Não avancei código nem alterei o plano.

## Evidência do plano

Na planilha `V2G — Plano de execução | Novembro 2026`, aba **Dezembro | Agências**:

- Linha 9, `GOO-01 · P0`, está **Em andamento**, responsável **Frente de automações Google + Central**. A prova exige autorização da agência, descoberta e vínculo exato de contas. A própria linha diz que ID não concede acesso e que conta sem vínculo exige convite e aceite.
- Linha 19, `AG-08 · P1`, é compartilhada entre Central e Automações Google. A janela de piloto depende de autorização e hierarquia Google; não há evidência no plano de que essa prova tenha sido concluída.
- Linha 15, `AG-07 · P0`, depende de AG-02/04; AG-04, linha 12, está planejada para depois da prioridade Google e das regras de vagas.

Na aba **Dezembro | Automações**:

- Linha 8, A02, está **Planejado** e exige prévia/prova local com hierarquia autorizada, seleção de 100 IDs, deduplicação, progresso, erros recuperáveis e vínculo exato.
- Linha 9, A03, está **Em andamento** e depende de A02, autorização da agência e hierarquia Google; a prova esperada inclui customer real lido na API e vínculo autorizado no QA.

## Estado local observado

- `git status --short --branch` mostrou `main...origin/main` e alterações locais pré-existentes em arquivos de produto, documentação e configuração, além de novos componentes, rotas, testes e migrations. Nenhuma dessas alterações foi descartada ou substituída neste diagnóstico.
- `docs/estado/n26-lote-agencias-cnpj-alfanumerico-02-12.md` registra a entrada em lote e testes locais, mas diz que aquela prévia persistia em memória e que a continuação dependia de gravação autenticada por agência/anunciante.
- `docs/estado/n26-cadastro-agencia-servidor-qa-02-12.md` registra candidato e provas locais/QA de cadastro, além de uma mudança de carteira somente local. Registra também que o aceite do contador de reuniões na Mesa do Cauã segue pendente.
- `docs/handoffs/agencias-vagas-transicao-dezembro-25-11.md` atribui coleta/prova Google à frente de Automações e declara que teste local não equivale a coleta real.

## Bloqueio, dono e próximo passo

**Bloqueio:** falta a evidência de autorização Google e hierarquia de contas necessária ao A02/A03, além do aceite de operação da Mesa indicado no registro de QA. Não inferir consentimento por ID declarado, nem transformar dados fictícios em acesso real.

**Dono da dependência:** frente de Automações Google para A02/A03; Central para integrar a entrada da agência depois da prova. O aceite de reuniões pertence à sessão do gestor/Cauã.

**Próximo passo independente:** a frente de Automações concluir ou registrar o bloqueio concreto de A02/A03; depois, reavaliar AG-08 e AG-07 contra as provas e dependências atualizadas. Até lá, preservar a candidata local e não duplicar a conexão Google neste checkout.

## Limite desta verificação

Este documento registra leitura do plano, documentação e estado Git local em 03/12/2026. Não foi executado teste, implementação, migration, escrita na planilha, publicação ou ação externa. As alterações pré-existentes permanecem no checkout.
