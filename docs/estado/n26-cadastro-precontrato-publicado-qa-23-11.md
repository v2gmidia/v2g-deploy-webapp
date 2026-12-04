# Cadastro pré-contrato publicado só na QA — 23/11/2026

## 0. Conclusão e próximo ato

Bloco de instalação/publicação concluído. QA com cadastro anterior a contrato/pagamento, sessão já confirmada → contrato pendente, sem novos direitos de anunciante. Cobranças e todos os envios permanecem OFF. Produção não foi alterada.

Próxima prova, ainda **não autorizada como envio**: comprador novo receber e confirmar o próprio e-mail na QA. O cadastro Auth novo não foi executado, pois sua flag de envio está false. Não declarar entrega de e-mail, assinatura ou compra válida concluídas.

Validação completa: [VALIDACAO.md](../../../webapp-contrato-calendario-qa-21-11/docs/qa/cadastro-precontrato-publicado-23-11/VALIDACAO.md).

## 1. Destinos e pacote

- Supabase QA `zskpijnqgkqwxksqmzmf`, migração `20261123191637_cadastro_precontrato_qa`.
- Vercel QA `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`, publicação `dpl_HsqG472H4uueZ85nwAeeKahsQnEF`, READY.
- Alias: https://v2g-webapp-qa.vercel.app. `target=production` é o nome interno do destino do projeto QA isolado; projeto oficial intocado.
- 693 fontes candidatas, 19 diferenças revisadas; preservada a recuperação de senha do bloco anterior. Publicado por pacote, sem Git.
- Código e provas na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`. Manifesto e resultado em `docs/qa/cadastro-precontrato-publicado-23-11/`.

## 2. Backup e preservação

Backup privado fora do repositório em `C:/Users/victo/.codex/private-backups/v2g/2026-11-23-cadastro-precontrato-qa/`. Metadados de 79 tabelas e dados de 27 tabelas do escopo, 132 registros. Restauração local descartável, aplicação da mesma migração e retorno vazio conferidos. Sem registros Auth, credenciais Meta ou restauração remota.

As 79 tabelas antigas estavam idênticas antes/depois da migração. Após a prova de navegação, registros anteriores idênticos, descontando exclusivamente as novas linhas identificadas do ensaio QA. Proprietário, ACL e configuração dos dois corpos antigos preservados; novo RLS/ACL fechado e nenhum grant de leitura Auth.

## 3. Navegação e intenção de teste

Chrome, sessão legítima já confirmada de Victor: contratação com dados explicitamente fictícios → cadastro/e-mail confirmado → preparação do contrato. Sem forjar usuário, papel, sessão ou assinatura.

Contexto `6c199306-0a83-4176-89a2-3be777830cdd`; intenção `21e0f3a2-2112-47b0-a965-d992ce4e6d04`.

Banco: `awaiting_payment`, `business_id=null`, nenhum cliente/cobrança/assinatura Asaas, nenhum marco de criação financeira, uma matrícula documental, zero versões, zero reservas, zero acesso nominal a anunciantes. O cadastro teste permaneceu na QA com nomes FICTÍCIOS; não representa comprador ou pagamento real. Não apagar ignorando os guards. Retorno vazio não se aplica mais a esse estado com uso.

Requisições sem cookies negaram dados do contexto e contrato e desviaram `/inicio` para login. HTTP 200 em páginas de não encontrado por streaming foi avaliado pelo corpo, não declarado autorização. Segunda sessão negou contexto; acesso de operador ao contrato não foi usado como negativa de comprador. Os testes locais cobrem também outra identidade de comprador, adulteração, concorrência e repetição.

## 4. Controles e limite da prova

`V2G_COMMERCIAL_PRECONTRACT_QA_ENABLED=true`; `V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_QA_ENABLED=false`. Sete controles financeiros/envio comercial continuam false; piloto `closed`. Nenhum pagamento, e-mail real ou anunciante foi criado/liberado. Os 95 testes locais, tipos e build já revisados continuam sendo a base; fonte publicada é a mesma. Build remoto READY.

Não houve envio Auth novo. A mensagem **E-mail confirmado** reconhece uma identidade que já tinha confirmação legítima. Prova real de nova confirmação e percurso da primeira contratação válida ainda pendentes, por decisão de manter envio/cobrança OFF.

Plano atualizado e relido: **Visão geral!A2:A3,C6,D6,F6** e **Próximos passos!A5,H9,H11**. Oito células, somente valores; notas/formatação/validações preservadas. Revisão por metadados, sem inspeção visual do Sheets neste bloco.

Responsável: Central. Próximo ato: revisão de Victor e decisão sobre prova de e-mail QA. Sociedade/acesso fiscal V2G continuam com Victor e chat de contratos; este bloco não usa a Contabilizei da Piligrin nem troca CNPJ.
