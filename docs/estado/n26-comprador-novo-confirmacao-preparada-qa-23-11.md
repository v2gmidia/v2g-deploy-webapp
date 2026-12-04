# Comprador novo — confirmação preparada somente QA — 23/11/2026

## Estado verificável

Autorização de Victor: testar comprador novo e enviar confirmação apenas QA; cadastro → confirmação → contrato, sem liberar anunciantes. Cobranças e demais envios desligados; nenhuma produção.

Publicação final: `dpl_8jwgtiuQYhQN9C5ZuT9AB3Vp8W96`, READY, alias `https://v2g-webapp-qa.vercel.app`. Projeto isolado `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`. Supabase `zskpijnqgkqwxksqmzmf`. Sem migração nova ou Git de escrita.

Comprador de teste: `victor.cabral+qa-cadastro-20261123@v2gmidia.com.br`, ausente no Auth antes da prova; destino é variação da caixa já controlada por Victor. Contratante/anunciante e demais dados do ensaio identificados como FICTÍCIOS. Não é contratação da Nota nem migração de cliente real.

Contexto criado e confirmado legitimamente por formulário anônimo: `6913ee23-4625-47a6-9cb8-fdb065bfbbf2`. Nenhum pedido/cobrança criado nesta preparação. Cookie de capacidade mantido pelo navegador, nunca lido ou forjado.

## Correções concretas

- Modelo Auth Confirm sign up QA usava `RedirectTo?token_hash`, incompatível com `RedirectTo` contendo `?next=`. Ajustado apenas separador mediante metadado de apresentação `precontract_qa`; modelo recarregado e persistência conferida. Modelo sem indicador preserva link anterior. Nenhum papel/autorização deriva desse metadado.
- Envio Auth limitado ao e-mail e contexto exatos; ausência/diferença de configuração bloqueia. Reserva existente impede repetição do envio.
- Comprador sem sessão era recusado porque getUser retorna AuthSessionMissingError. Defeito reproduzido em teste antes da correção. Somente ausência explícita de sessão com user=null é aceita para ler o rascunho com cookie original. Falha Auth, sessão contraditória ou cookie ausente continuam negados.
- 97 testes dirigidos aprovados; build com tipos aprovado, ambiente isolado e sem credenciais/rede externa nos ensaios. Depois da publicação, visitante deslogado abriu a tela real de criação de cadastro com botão habilitado.

Base da composição: `dpl_HsqG472H4uueZ85nwAeeKahsQnEF`. Pacote mantém 693 fontes, 689 idênticas e quatro alteradas. Publicação intermediária `dpl_4jSPq9QPNLsRo4VDeWtxvwWZsUap` precedeu a descoberta do defeito anônimo e foi substituída pela final. Não reutilizar essa intermediária.

## Travas e limite da prova

Confirm email e custom SMTP já ligados na QA; Site URL QA e callback /auth/confirmar conferidos. Senhas SMTP/chaves não lidas nem alteradas. Notificações de segurança extras estavam desligadas e foram preservadas.

Única exceção ativada: `V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_QA_ENABLED=true`, limitada por TO/contexto deste ensaio. Sete controles existentes de checkout, API, financeiro, recorrência e envio comercial/payment email permanecem false; piloto comercial closed. As opções de preparação de mensagens não equivalem a despacho.

Ainda NÃO comprovados: novo usuário criado, recebimento do e-mail, confirmação efetiva pelo titular e contrato pendente desse novo comprador. Nenhum desses resultados deve ser declarado concluído antes da ação privada e da conferência posterior.

## Próxima ação

Responsável Victor: na aba QA de cadastro deixada em handoff no navegador interno, definir/repetir senha, marcar conferência não vinculante e submeter uma vez; abrir confirmação privadamente. Não mandar senha/link/código ao chat.

Responsável Central após resposta: conferir Auth confirmado pelo fluxo legítimo, entrega por metadados sem ler token/link, continuar até contrato pendente sem assinatura/cobrança, validar ausência de permissões/anunciantes e preservar as 14 tabelas do baseline. Desligar novamente o envio Auth e publicar essa desativação na QA após a tentativa. Se o contexto expirar antes do envio, revalidar pelo fluxo público, sem editar TTL/ledger/Auth para fabricar prova nem disparar reenvios.

Evidência local: `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/confirmacao-comprador-novo-23-11/` (testes, build, manifesto 693, template/retorno e baseline das 14 tabelas antes do Auth).

Planilha existente atualizada em oito células de valores, preservando notas, formatação e estados. Comercial continua em andamento; sem conclusão antecipada de pagamento, fiscal ou abertura de vendas.
