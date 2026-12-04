# Documentação de Cauã sobre a operação do gestor

Recebida em 26/11/2026, às 16h54, no grupo de WhatsApp **🎯 03 | SuperGestores** (comunidade V2G TEAM), enviada por Cauã Carlos. Conferência e análise feitas em 27/11/2026. Os originais baixados estão nesta pasta; os arquivos `.pdf.txt` são extrações de texto para busca, e o `.ogg` é o áudio original. A transcrição `.txt` do áudio foi gerada automaticamente e pode conter erros de palavras.

| Arquivo | Papel | Integridade SHA-256 |
| --- | --- | --- |
| `V2G_Proposta_Automacoes_Rotina_Gestor_Trafego.pdf` | Proposta V2G v1.0, 13 páginas, 26/11/2026, para avaliação de Victor e Central. O próprio PDF diz que não autoriza envios, cobranças, anúncios ou deploys. | `4F65DDFD7E4FCEC671876556005C052E3ECC7EEBD116A6B17DA5866858F0F0D4` |
| `Playbook_Gestor_Trafego_Pago_v3.0.pdf` | Playbook da antiga empresa de Cauã, PROWL MARKETING, 13 páginas, maio/2026. Referência de processo; não é norma operacional da V2G. | `C6F8B6695269B00331300CDF7EF6CF5DC8C5BAC6A6472BAB684C71F664241837` |
| `Caua-audio-2026-11-26-1654.ogg` | Explicação falada da relação entre os PDFs. | `B37017C7B2FF97F8E2E1A3EED5564BA698F7606F1E8B41B6B579F1012D8B87C3` |

No áudio, Cauã explica que o segundo PDF descreve processos da antiga empresa e que preparou o primeiro como material de ideias para as automações iniciais da V2G. A transcrição automática preservada ao lado contém algumas palavras incertas; essa é a leitura do sentido geral, não uma citação literal.

## O que os documentos propõem

O PDF da V2G prioriza: **P0** relatório semanal revisável, vigilância de saldo/regularidade de pagamento e radar diário de métricas; **P1** relatório mensal, metas por conta, checklist de entrada, estudo e criativos assistidos; **P2** diagnósticos e automação de execução apenas depois de fonte, acesso, controles e aprovação confiáveis. Propõe a Mesa do Gestor como fila de relatórios pendentes, alertas, dados a conferir e contas atribuídas. A ordem e o plano de 90 dias do PDF são propostas de Cauã, não compromissos aprovados da V2G.

O playbook antigo descreve rotinas diárias, relatórios, avisos de saldo e onboarding com Metrifiquei, Trello, Spotform e Make. Seus horários, metas numéricas, ferramentas e prazos pertencem à antiga empresa; não transferir para a V2G sem decisão e prova das integrações. Também prevê contato diário direto do gestor com o cliente final no grupo de WhatsApp. No modelo comercial atual da V2G, a agência contratante detém o relacionamento com o cliente final, que não acessa a plataforma; o destinatário padrão de relatórios e alertas precisa refletir isso.

## Decisão de automação por bloco

| Bloco | O que automatizar | Condição ou parte humana | Estado conhecido pelos registros consultados |
| --- | --- | --- | --- |
| Relatórios semanais e mensais | Janela de segunda a domingo e mês civil anterior, leitura por conta/canal, fórmulas, comparação com período equivalente, rascunho editável, origem/cobertura, fila e registro de envio. IA pode redigir a leitura rápida **apenas** a partir de fatos calculados e conferidos. | Gestor aprova texto, destinatário e interpretação; envio ao WhatsApp continua manual até canal e regras validados. Não inventar alcance, conversas ou resultado quando a fonte não entrega a métrica correspondente. | O handoff de 25/11 registra resumo/rotina manual em QA; gerador completo e envio não foram comprovados nesta análise. Frente **Supergestor — automações Meta e Google** é dona desta construção. |
| Meta e Google | Adaptadores de leitura por conta autorizada, fuso, moeda, data de coleta, métricas e ações de conversão separadas. Alerta de coleta incompleta e dados ausentes. | Validar IDs/vínculo ao negócio e confrontar uma semana e um mês com as interfaces oficiais. Meta e Google usam definições distintas; não fundir conversas e conversões. | O handoff de 25/11 registra parte da leitura Meta via backend e um coletor Google existente; alcance, atribuição de conversas, credencial efetiva e leitura Google real na Mesa/relatório ainda exigem prova específica. |
| Saldo e risco de interrupção | Quando houver fonte oficial válida: classificar pré-pago/cartão/fatura, mostrar saldo confirmado, estimar dias de cobertura com gasto médio válido, deduplicar alerta e criar tarefa interna. | Financeiro/gestor confirma método, recarga, destinatário e orientação. Percentuais de 30%/10% exigem definir o que representa 100%; Pix e cobrança não são gerados automaticamente. | Saldo oficial por conta e vínculo confiável não estão provados. Sem isso, apenas `saldo desconhecido` e tarefa de conferência; não exibir zero presumido. |
| Radar diário e metas | Detectar anomalias, falhas de leitura, campanhas sem entrega e prioridades a partir de metas aprovadas por conta e período comparável. | Gestor valida causa e plano; limites universais do playbook antigo não servem como regra para todos os clientes. | Pode começar por leitura e fila interna após validar dados; recomendações e mutações automáticas ficam em fase posterior. |
| Entrada de agência/anunciante e documentação | Checklist de acessos, identidade agência → anunciante → conta → gestor, pendências, estado, histórico, template de registro operacional e rascunho de estudo. | Aprovar objetivo, verba, canal, estratégia, peças e quem pode receber cada comunicação; conferir acessos reais antes de operar. | Estrutura é factível; a oferta comercial nova e os papéis ainda precisam ser reconciliados com o que o produto implementa. |
| Criativos e campanha | IA pode sugerir hipóteses, pedidos de material e diagnósticos com fonte e incerteza visíveis. | Escolha de estratégia, aprovação de peça, mudanças de campanha/orçamento, publicação e consequências financeiras permanecem com responsável humano e autorizações específicas. | Nenhum trecho dos PDFs autoriza escrita na Meta nem publicação. |
| Mensagens externas | Preparar texto organizado e personalizável, com agência/cliente, período, fonte e aprovador; registrar quando realmente enviado. | Definir se a agência recebe e repassa ou se autoriza contato direto; validar canal oficial e consentimento antes de qualquer envio automático. | Integração para envio aos grupos atuais de WhatsApp não está comprovada. O processo antigo de mensagem diária ao cliente não deve ser copiado. |

## Ordem prática e responsáveis

1. **Victor + frente de automações:** escolher o formato e destinatário do primeiro relatório na relação agência/cliente. O piloto inicial Meta continua Dúú Gomes, com Piligrin como agência. Validar métricas, período e regra de comparação; gerar rascunho em QA, sem envio automático. A frente de automações, não este chat, mantém o código de relatórios e Google.
2. **Frente de automações:** provar leitura Google real de conta autorizada, com ID, vínculo, fuso, moeda e comparação com Google Ads; depois ligar o mesmo contrato de relatório à Mesa. Fleetlink é exemplo de formato, não prova de acesso atual.
3. **Victor + financeiro/operação:** identificar contas pré-pagas e fonte do saldo real; definir base de recarga, responsável e limites antes de ligar alertas de 30%/10%. Começar com alertas internos e dados ausentes visíveis.
4. **Cauã:** manter a prioridade atual de App Review; depois conferir o primeiro relatório e os alertas como gestor, com problemas concretos. A investigação OAuth/System User e a homologação do revisor pertencem ao chat Supergestor Cauã, separados do desenvolvimento das automações.
5. **Victor:** decidir política de comunicação com agências e exceções autorizadas de contato com cliente final; só então considerar saída automática, com prova do canal e registro de aprovação/entrega.

## Limites de evidência

- A fonte V2G é proposta de trabalho, não decisão ou funcionalidade entregue.
- A fonte PROWL é experiência de outra empresa, não instrução a executar na V2G.
- A visão exibida na Mesa e a origem real da credencial Meta são provas distintas; a credencial efetiva segue sob investigação para o App Review.
- Não houve nesta análise teste de coleta real Meta/Google, conferência de saldo oficial, disparo de mensagem, alteração de anúncio, deploy ou migração.

Referência de coordenação existente: `docs/handoffs/supergestor-automacoes-meta-google-25-11.md`. Não duplicar a implementação dessa frente. Os estados de produto acima são derivados desse registro de 25/11, não de uma nova auditoria de código ou teste das APIs em 27/11.
