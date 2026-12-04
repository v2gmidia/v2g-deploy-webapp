# Contrato/calendário preparados e atendimento fiscal encaminhado

21/11/2026. Autorização: preparar ajustes de contrato/calendário apenas para revisão da QA, mostrar antes de aplicar, manter cobranças/envios OFF e produção preservada. Acompanhar a Contabilizei manualmente em intervalos de três minutos enquanto houvesse avanço; revisão jurídica no radar de Victor e texto curto de stories, sem publicação.

## Preparação entregue

Pacote em [contrato-calendario-21-11](../qa/contrato-calendario-21-11/README.md). Protótipo `proposta-qa.ts` e testes independentes, sem import por arquivo do produto. Fluxo proposto: preparar proposta e contrato final → conferir assinaturas/poderes e termos exatos → conferir calendário aceito → revisão operacional → habilitar pagamento em bloco próprio → confirmar pagamento pelo fluxo legítimo → liberar cobertura exata → recorrência seguinte sem duplicar primeiro mês.

Base lida: `C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11`. Seis fontes relevantes permanecem iguais ao manifesto da publicação de 20/11, registro em `base-conferida.json`. Nenhuma fonte de produto foi editada, nenhum contrato/pagamento existente reescrito e nenhum dado migrado.

Conflitos encontrados: `lib/contratacao/preparo-assinatura.ts` ainda exige pagamento antes do preparo da assinatura; `checkout-contexto-v1-servidor.ts` usa a data corrente como primeiro vencimento; `recorrencia-contexto-v1.ts` calcula ciclos sequenciais com ajuste de fim do mês. Não remover guardas de um caminho para adaptar outro. A proposta explicita a futura integração assistida e preserva o legado.

O protótipo compara pedido, contexto, agência, snapshot, unidades, preço e datas com o hash dos termos assinados. Modelo de revisão/aprovação apenas comercial não passa como modelo final liberado. Exige as partes necessárias e referências de poderes, prova identificada e cronologia coerente. Intenção financeira já iniciada exige conciliação, não recriação. Produção e projeto oficial recusados. Mesmo a proposta coerente mantém `canCharge=false` e `canSend=false`.

Escopo do calendário ensaiado: mensal, dias 1–28, seis ciclos e São Paulo. Dias 29–31, antecipados, período parcial e início vencido têm limite explícito/pendência; não se escolheu política fiscal nem alteração unilateral de datas. Nenhum filtro foi aplicado ao checkout real.

**46 testes passaram, zero falhas, e TypeScript estrito sem emissão aprovado.** Dados sintéticos, sem rede/banco/provedores externos. Não é teste integrado de rotas, banco, assinatura real ou cobrança. Comandos/limites em `RESULTADO-LOCAL.md`. Não houve build de aplicativo ou publicação por esta preparação.

## Contabilizei

E-mail anterior preservado: enviado em 21/11 às18h25, fio `1a1ffffe07a54640`, pacote fiscal v2. Neste turno, pedido de confirmação/encaminhamento entregue no WhatsApp oficial às19h56. **Contador Inteligente** confirmou recebimento às19h58 e informou **30397671**. A resposta genérica confundiu município (RJ) com o histórico de Curitiba e não fechou F1–F6. Pedido específico de conferência cadastral e validação humana entregue às20h01; nenhum parâmetro adotado.

Às20h03 o atendimento automatizado declarou não conseguir responder e ofereceu especialista. Informou atendimento humano de segunda a sexta, 9h–18h, ou chamado com retorno por e-mail em três dias úteis. Às20h04 foi entregue a escolha **Registrar chamado** e recebida a confirmação **“Chamado registrado! Nossa equipe irá analisar e retornará assim que possível.”** Nenhum novo número foi fornecido, não criar outro. Matriz F1–F6 e estados em `ATENDIMENTO-CONTABILIZEI.md`.

Desfecho da rodada automática: recebimento confirmado e chamado encaminhado; análise fiscal humana **pendente**. Prazo é o informado pelo atendimento, não compromisso de conclusão da Central. Checagens repetitivas de três minutos encerradas após esse desfecho para evitar loop; não criada automação deste job e não enviadas novas cópias do pacote. Nenhuma aprovação jurídica/fiscal presumida.

## Radar jurídico e panorama

Jurídico continua com Victor para obter indicação e decidir revisão profissional pontual; texto de stories preparado no README e na resposta. Nenhuma mensagem publicada ou profissional contratado. Pacote jurídico de 20/11 preservado, sem envio.

Panorama sustentado pelas provas registradas: três perfis estruturados, percurso produtivo Piligrin/Dúú com números/gráfico/volta validado; demais clientes precisam de sua implantação e seus ativos. Comercial oficial fechado e base QA ensaiada; primeira contratação válida, caixa de entrada e novo comprador ainda sem prova externa. Criativos/HTML na QA, com geração paga fora da prioridade; conteúdo das agências. Rotina do gestor, expansão Nota e App Review continuam frentes próprias, sem declaração de aprovação universal ou Google automatizado.

## Plano existente atualizado

[Sheets](https://docs.google.com/spreadsheets/d/1aGJo0yv278rpr4Nb1409uFFP9ECO2DWFFB3GykBKR7o/edit): nove células, `Visão geral!A2:A3`, `F6`; `Próximos passos!H9`; `Novembro — execução!K2:L2`; `Decisões e riscos!B8:C8`, `E8`. Alterados somente valor textual/nota; conteúdo e notas anteriores preservados, formatos e validações conferidos. Atualização posterior de cinco dessas nove células refletiu a confirmação real do chamado, sem somar como novas entregas.

Nove valores finais lidos de volta; quatro abas conferidas no navegador a 100%. Visão geral/F6, H9, L2 e B8 legíveis nas capturas; tooltip de nota ocultou parte dos campos vizinhos em algumas vistas, que foram conferidos pelo conector. Não alegar inspeção visual integral de cada nota/célula.

## Controles e limites

Sete controles plain do projeto isolado QA `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn` relidos como `false`, sem decrypt de segredo: recorrência, checkout contexto, preparo de envio financeiro, financeiro contexto, e-mail pagamento, checkout e API checkout. Target técnico Production é desse projeto isolado QA, não do aplicativo oficial. Nenhum valor/configuração alterado.

Sem aplicar protótipo, SQL, migration, alteração de contrato real, assinatura, cobrança, NFS-e, envio automático, anúncio, verba, credencial, permissão, Git de escrita ou produção. As mensagens manuais à Contabilizei foram autorizadas nominalmente e não ligam os automatismos do produto.

## Próximo ato

Victor revisa o pacote de preparação e mantém indicação jurídica no radar. Contabilizei retorna o chamado. Central confronta F1–F6 com a resposta identificada e prepara a integração QA somente em bloco próprio autorizado. Depois: revisão, eventual aplicação/publicação QA autorizada, provas do fluxo e decisão nominal sobre primeira contratação válida. Não prometer data de abertura com dependência fiscal pendente.
