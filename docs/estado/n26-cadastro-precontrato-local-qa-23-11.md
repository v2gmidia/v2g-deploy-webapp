# Cadastro antes do contrato e pagamento — 23/11/2026

## 0. Resultado e próximo ato

Implementação local para QA pronta para revisão. **95 testes, tipos e build aprovados.** Nada aplicado ao banco remoto, publicado, cobrado ou enviado neste bloco. Produção intocada.

Próximo ato: Victor revisar o pacote. Aplicação futura somente na QA exige backup privado, prova de restauração e publicação autorizados. A prova com recebimento real do e-mail é separada: envio Auth e mensagens comerciais continuam sem ativação.

Pasta candidata preservada: `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`.

Revisão: [REVISAO.md](../../../webapp-contrato-calendario-qa-21-11/docs/qa/cadastro-precontrato-23-11/REVISAO.md). Evidência e delta completo: `docs/qa/cadastro-precontrato-23-11/manifesto.json` na candidata. Inclui a correção local anterior de recuperação; não confundir com publicação já realizada.

## 1. Autorização e comportamento

Pedido de Victor: implementar cadastro anterior a contrato/pagamento só na QA, confirmar e-mail sem liberar anunciantes, testar e deixar para revisão, com cobranças/envios OFF.

O percurso entregue para o contrato vigente de agência mensal/cartão é dados confirmados → cadastro → confirmação legítima do e-mail → contrato em preparação. Não foi criada identidade real da Nota/Matheus, agência, anunciante, cobrança, assinatura de contrato ou concessão de acesso.

Quem já tem conta entra com o mesmo e-mail confirmado e retoma sem outro cadastro. A intenção e a matrícula documental são gravadas atomicamente, sempre pendentes. Carteira e anunciantes continuam dependendo dos direitos reais existentes; este pré-cadastro não os concede.

## 2. Fatos no código da candidata

- `lib/contratacao/precontrato-qa.ts:5`: ativação QA exata, separada da flag de envio Auth, ambas fechadas por padrão.
- `lib/contratacao/precontrato-qa-servidor.ts:18`: leitura limitada por contexto/capacidade ou `getUser()` confirmado; sessão de outro destinatário é negada.
- `app/contratar/cadastro/actions.ts:23`: normal `signUp`, dados canônicos, reserva anterior ao Auth, sem cadastro administrativo ou confirmação artificial. Uma sessão automática inesperada para a continuidade e é encerrada.
- `app/contratar/cadastro/actions.ts:53`: contrato só depois de identidade confirmada; pedido permanece sem pagamento e sem negócio vinculado.
- `lib/contratacao/vincular.ts:17` e `docs/qa/cadastro-precontrato-23-11/schema-candidato.sql:14`: registro privado de negação protege também a reivindicação antiga por e-mail; nenhuma leitura nova de usuários Auth concedida ao servidor.
- `lib/contratacao/contrato-calendario-qa-servidor.ts:21`: matrícula sem versão documental passa a `awaiting_proposal`, permitindo proposta do operador legítimo; erro de leitura segue fechado.
- `app/contratar/ComercialFormulario.tsx:45`: entrada no cadastro antecede pagamento, sem relaxar o piloto financeiro fechado.

## 3. Provas e limites

19 provas novas de pré-cadastro + uma de recuperação para este destino, com 75 regressões anteriores: **95/95**. PostgreSQL local descartável com SQL real; Auth/OTP/PKCE/provedores simulados e sem credenciais externas. Testados isolamento, adulteração, repetição, concorrência, estado pendente, bloqueio de acesso, baseline divergente e retorno vazio/recusa de apagar registro usado.

Tipos e build do código final aprovados. 693 fontes candidatas: 674 fontes publicadas preservadas e 19 diferenças totais sobre a publicação QA conhecida, contando a correção local anterior de recuperação. Nenhum fonte publicado removido. Sem Git, migração remota ou deploy.

Não é prova de entrega de e-mail nem validação da sessão no navegador publicado. A renderização dos componentes reais foi conferida localmente, preservando CSS e marca editorial existentes.

Pacote SQL está fora da pasta automática de migrations: uma tabela, cinco funções de serviço e duas guardas de negação em corpos existentes. Instalação exige baseline integral; preserva proprietário/ACL/configuração. Retorno testado apenas em banco local descartável; nenhum backup privado novo foi capturado neste bloco.

Contexto mantém validade original de 30 minutos. Pedido anônimo antigo ou com pagamento iniciado não troca de titular e precisa de conferência. Nenhuma condição de contrato nova para cliente direto/anual/semestral foi presumida.

## 4. Plano e continuidade

Planilha existente atualizada e relida: **Próximos passos!A5, H9, H11**, distinguindo pronto localmente de publicado na QA. Somente valores dessas três células; formato, notas, fórmulas e opções de estado preservados. Verificação por dados/formatação da API, sem inspeção visual da planilha no navegador neste bloco.

Responsável pelo pacote: Central. Responsável pela revisão: Victor. Próxima prova após instalação autorizada: um destinatário real confirmar o próprio e-mail e consultar só a contratação pendente, com duas sessões isoladas e pagamentos/envios comerciais OFF.

Fiscal da V2G continua separado da Piligrin, conforme checkpoint anterior. Este bloco não transfere entidade/CNPJ, acessa conta de Gabriel ou resolve o impedimento fiscal por suposição.
