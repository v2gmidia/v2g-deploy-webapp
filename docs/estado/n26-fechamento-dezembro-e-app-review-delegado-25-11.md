# Novembro, proposta de dezembro e App Review — 25/11/2026

## Mudança e responsáveis

Victor pediu evitar duplicação do Google e manter esta Central no fechamento de novembro e na proposta de dezembro. O chat **Supergestor — automações Meta e Google** (`01a21394-a248-7343-85e8-1b25dcfb71ef`) mantém coletor Google/Fleetlink, integração à Mesa, relatórios e automações. A Central leu o manifesto e a auditoria do pacote local: 30 testes relatados; demonstração fictícia; sem coleta real, integração WebApp ou persistência durável. Não repetiu testes nem iniciou outra coleta.

Depois Victor encaminhou uma resposta de Cauã e determinou que o trabalho e acompanhamento do **App Review fossem 100% para Supergestor Cauã** (`01a1a829-f485-7dc2-a034-b7ffe3f0fa5a`). Mensagem entregue pela ferramenta do aplicativo. Confirmação observada no turno `01a214f2-29c3-7682-942e-e2e312e98cdf`: o chat assumiu o App Review, começou o rastreamento somente leitura da credencial e preparará proposta de homologação sem criar contas ou alterar permissões neste bloco. A Central só consolida marcos, sem investigação ou cobrança paralela.

## Evidência nova relatada por Cauã

Mensagem reproduzida por Victor: Cauã entrou na QA com a própria conta, abriu a Mesa e os números do Dúú atribuído a ele. Tela declarou conta Meta `act_1165478988908157`, período 01/11–25/11/2026, BRL, America/Sao_Paulo, fonte Meta Marketing API. Ele não realizou escrita/publicação/alteração de anúncio.

Limite: é relato recebido, sem comparação independente dos números com a Meta nesta Central. Não comprova se a consulta usa OAuth do usuário ou System User. Essa investigação é do chat Supergestor Cauã. A sessão de outro operador usada anteriormente pela Central continua com bloqueio legítimo por atribuição; não reatribuir Dúú para resolver a investigação. A leitura dos números tampouco prova o resumo mensal manual completo.

## Planilha atualizada

Destino: [V2G — Plano de execução | Novembro 2026](https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit).

- 28 células reconciliadas em Visão geral, Próximos passos, Novembro — execução e Cauã — operação, preservando conteúdo anterior nas notas e formatos. Valores/notas relidos sem divergência.
- Nova aba **Dezembro — proposta**, ID `2026120101`. Seis resultados propostos: comercial/fiscal, Google real na Mesa, relatórios dos dois canais, entrada por lotes, etapa controlável do App Review e alertas com fonte comprovada. Responsáveis, janelas condicionais, dependências e critérios registrados. Metas quantitativas de clientes/receita/capacidade dependem de Victor; não foram inventadas.
- Tabela nativa `PlanoDezembro2026`, ID `280482828`, A6:G12. A conversão nativa inseriu uma linha acima; não reaplicar o arquivo inicial de criação sem ajustar coordenadas. Estado com opções Planejado/Em andamento/Bloqueado/Local/QA/Produção; seis resultados inicialmente Planejado. Cabeçalho marinho e notas/rodapés de proposta preservados. Conferência visual parcial em Chrome e leitura de células concluídas; não houve auditoria visual integral de todas as colunas.
- Após a direção de transferência do App Review, nove células de responsáveis/próximas ações foram atualizadas nas quatro abas pertinentes, com histórico nas notas. Releitura verificou nove valores/notas e formatos preservados, zero divergências. Os estados de execução anteriores não foram elevados por consequência da transferência.
- Evidência da primeira reconciliação: `docs/qa/novembro-dezembro-planejamento-25-11/alteracoes.json`. Esse arquivo é histórico de alterações, não roteiro de reaplicação.

## Próxima ação e limite

1. **Supergestor Cauã:** comprovar caminho efetivo da credencial sem revelar segredo; propor ambiente/acesso/dados dedicados de homologação antes de mudanças de segurança ou submissão. Responsável humano: Cauã Carlos; Victor revisa.
2. **Supergestor — automações Meta e Google:** conferir acesso real autorizado por customer ID, Fleetlink primeiro se disponível; período/moeda/fuso/conversões/proveniência e isolamento; preparar Mesa/relatórios, sem outra implementação na Central.
3. **Central:** encerrar pendências comerciais/fiscais e provas de novembro com evidência no ambiente correspondente; carregar para dezembro somente o que restar, sujeito às decisões de Victor e dependências externas.

Nenhuma nova consulta Google, acesso/credencial, atribuição, migração, publicação, anúncio, verba, cobrança ou envio automático foi executado nesta coordenação. Não houve commit, push ou alteração de produção.
