# Pedidos: ações do operador e alcance financeiro — QA local, 24/11/2026

## Bloco autorizado

Avançar pendências comerciais na QA enquanto Gabriel responde, com cobranças/envios OFF e produção intocada. Victor perguntou se Pedidos cobre todas as vendas Asaas e se o botão Pix registra recebimento.

## Alcance conferido no código

- `lib/contratacao/pedidos-nominais-operador-v1.ts:45`: consulta `commercial_orders`, origem self_service com intake_context_id, dez por página; não é extrato global do Asaas. Cobranças externas/antigas não são importadas automaticamente por essa consulta.
- `app/(protected)/pedidos/page.tsx:61`: atendimento assistido separado, origem assisted, Pix direto e Asaas Sandbox quando habilitado; máximo cem registros. Não declarar conciliação integral nem faturamento somando as duas áreas.
- `app/(protected)/pedidos/Formularios.tsx:20`: novo pedido Pix não cria chave/QR Code nem comprova recebimento. Comprovante e conferência do crédito são etapas separadas; aprovação concede primeiro acesso. Não usar como livro-caixa, renovar venda criando outra ou duplicar recebimento Asaas.

## Correção concreta

Página já exigia e-mail confirmado, mas o helper das quatro actions assistidas só conferia papel de operador. Adicionada a checagem `email_confirmed_at`, derivada do getUser legítimo, antes de criar admin. Nenhum papel, usuário, sessão ou dado alterado.

Uma linha de produto alterada na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/app/(protected)/pedidos/actions.ts:15`. Comparação com manifesto fiscal da QA publicada: 693 fontes conferidas, 692 iguais e somente actions.ts diferente. Não houve commit/push/publicação ou aplicação de esquema.

## Testes

- Reprodução: quatro negativas falharam antes da correção; sessões sem e-mail confirmado alcançavam validações específicas das ações.
- 8/8 testes novos: negativas de identidade nas quatro ações, positivas locais com admin/RPC substituídos, crédito obrigatório, Asaas OFF.
- 8/8 regressões da consulta nominal com banco descartável e provedores substituídos.
- Tipos aprovados. Não contabilizar como executados dois scripts históricos ausentes na candidata, incluídos no comando por engano; a regressão contabilizada corresponde apenas ao arquivo existente de Pedidos nominais.
- Sem transação financeira, mensagem, banco remoto, UI real de aprovação ou nova prova com Asaas. Oito flags foram conferidas OFF no bloco anterior desta conversa e não foram alteradas neste bloco.

## Evidência e próxima ação

Pacote `docs/qa/pedidos-operador-acoes-24-11/`: REVISAO.md com roteiro de uso, actions.ts.before, resultado-local.json, conferir-fontes.py. Teste novo: scripts/conferir-pedidos-acoes-operador.mjs.

Pronto para revisão local. Próximo ato técnico: publicar essa proteção somente QA após revisão/autorização de publicação; não aplicar em produção. Fiscal V2G segue dependente de Gabriel/contabilidade; primeira contratação válida e assinatura permanecem atos separados. Nenhuma necessidade nova de Victor para fechar este preparo.

Planilha reconciliada em Próximos passos!H9, mantendo notas/histórico, estrutura, formato e dependências. Sem marcar comercial concluído.
