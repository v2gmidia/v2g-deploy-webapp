# Fiscal V2G com Gabriel, encaminhamento societário e retomada local QA

23/11/2026. Victor corrigiu a identificação da contabilidade e autorizou encaminhar a frente societária ao chat de contratos, mantendo a Central nas pendências técnicas independentes, só QA. Sem produção, cobranças ou envios.

## Correção de empresa e encaminhamento

**Relato atual de Victor:** a Contabilizei acessível aqui é da **Piligrin**, outra PJ. A Contabilizei da **V2G** está sob acesso de **Gabriel** e Victor ainda não dispõe desse acesso. Não utilizar a conta Piligrin para confirmar CNPJ, município, enquadramento, alíquota ou emissão da V2G. O retorno humano anterior do chamado de e-mail 30397616 segue como resposta de atendimento bloqueado; não aprovou nenhuma F1–F6. Protocolo WhatsApp 30397671 preservado separadamente.

O acesso fiscal deve ser obtido pelo fluxo legítimo com o responsável. Preferência operacional: perfil próprio de Victor por convite/liberação do responsável, em vez de compartilhar senha. Nenhuma senha procurada, solicitada pelo chat ou copiada; nenhuma mensagem enviada ao Gabriel, novo usuário criado, responsável alterado ou sessão assumida por consequência deste encaminhamento.

Por autorização direta de Victor, a questão foi enviada ao chat existente **Preparar minuta parametrizada V2G**, ID `01a1171a-fc25-73c3-af66-05811ebe5836`, host local. Mensagem entregue e turno `01a2090f-3d42-72c0-804e-c85b1fc5f4c4` concluído. O chat recebeu: vínculo correto das contabilidades, separação societária ainda não formalmente concluída segundo Victor, três alternativas, preocupação com a aprovação Meta obtida em cerca de 45 dias e estimativa relatada de R$1.500 total/R$750 por pessoa, sem aprovação de gasto.

O chat apresentou comparação e roteiro de documentos/ativos e deixou a orientação na própria conversa. Sua recomendação foi provisória, condicionada a conferir situação atual e passivos; este checkpoint não executa uma escolha societária nem comprova portabilidade de aprovação Meta. Nenhum CNPJ foi fechado, aberto, substituído no aplicativo ou alterado em Asaas/Meta. A revisão favorável da minuta comercial relatada por Victor não se confunde com a formalização da sociedade.

## Avanço independente: retomada após senha esquecida

Achado reproduzido antes de corrigir: o link de recuperação do login comercial perdia `next`; callback/redefinição e login final também o descartavam. O comprador podia cair no Início em vez de retomar a contratação.

Correção implementada **somente localmente na candidata QA** `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`: oito fontes alteradas e dois helpers novos. Destino preservado nos quatro caminhos comerciais permitidos, sem endereço externo, parâmetros extras ou dados de autenticação na URL. O servidor limita o novo comportamento ao ambiente QA existente e à flag documental; OFF/ambiente divergente mantêm o caminho anterior. Nenhuma guarda de pagamento ou cadastro foi removida.

**75 testes dirigidos aprovados**, zero falhas/ignorados: dez novos da retomada + os 65 de contrato/checkout/recorrência. Tipos e build Next.js aprovados. Falha inicial de tipos ocorreu porque snapshots `.tsx` foram incluídos na compilação; preservados como `.before`, fora do código compilável, e o resultado final passou. Ensaio usa Auth/transportes substituídos, sem credenciais externas nem e-mail real. Não é prova com link real de recuperação.

Pacote de revisão da candidata: `docs/qa/retomada-comercial-23-11/REVISAO.md`, `manifesto.json`, logs/estados e snapshots anteriores. Fontes: `lib/auth-retomada-comercial.ts`, `lib/auth-retomada-comercial-qa.ts`, recuperação/redefinição/login e callback. Sem alteração visual de CSS, financeira, preço, documento contratual, banco ou permissões.

## Próxima entrega técnica identificada

Há uma lacuna real para comprador sem conta anterior: `app/(public)/entrar/actions.ts` só aceita cadastro com compra aprovada ou convite histórico; `lib/contratacao/cadastro-por-compra.ts` filtra `payment_approved`. O contrato assistido pré-pagamento exige titular confirmado/pedido com `buyer_profile_id`. Os testes anteriores usam titular previamente criado, portanto não comprovam primeiro cadastro antes da assinatura. A lacuna não está corrigida pela retomada de senha.

Próximo pacote: cadastro limitado à contratação legítima antes do contrato, confirmação do e-mail e retorno ao contexto exato, sem liberar negócio ou cobertura por criar identidade. Exigir proteção no servidor e no cadastro/claim; não usar CNPJ/nome/URL como autorização nem antecipar conta de Matheus. Desenho no pacote de revisão, sem aplicação ou criação de contas neste bloco.

## Plano, limites e parada

Quinze células do plano existente reconciliadas, mantendo valores antigos em notas, formatos, validações, estados e estrutura das tabelas: `Visão geral!A2:A3,C6:D6,F6`; `Próximos passos!A3:A5,H9,H11`; `Novembro — execução!K2:L2`; `Decisões e riscos!B8:C8,E8`. Fiscal agora indica o acesso **V2G com Gabriel**; o próximo trabalho técnico é retomada/cadastro pré-contrato. Revisão jurídica/societária fica no chat indicado; comercial não marcado concluído. Quatro abas conferidas visualmente a 100%, capturas e resultado em `docs/qa/comercial-acesso-fiscal-corrigido-23-11/`; nota histórica sobreposta em Decisões e riscos ocultou células vizinhas, cujos valores completos foram conferidos pelo conector.

QA publicada permanece `dpl_Fz3TCnt6NjNuyhStAko1Wp6uiSAQ`; nova correção está apenas local. Não houve publicação, migração, configuração remota, criação de cobrança, envio, mudança de credencial ou produção. Os sete controles financeiros/envios foram relidos no encerramento como `false`, sem descriptografar segredo; não foram alterados por este bloco.

Parada: apresentar correção local para revisão; próximo bloco técnico é o cadastro pré-contrato seguro na QA. Victor trata sociedade e acesso fiscal no chat encaminhado. Não retomar contato fiscal pela conta Piligrin nem repetir testes encerrados sem nova mudança.
