# Rotina e resumo mensal — pacote local baseado na QA, 25/11/2026

## Resultado e ambiente

Pedido de Victor: conferir lacunas e preparar rotina/resumo enquanto Cauã conduz App Review, somente QA, sem anúncios/cobranças/envios.

Pacote revisável em `docs/qa/rotina-resumo-gestor-25-11/`. Candidata isolada `C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11`, baseada nos 695 arquivos do último manifesto QA, conferidos por hash. QA vigente verificada por conector: deployment `dpl_5uueD43HupvVzvjkCgT8hTXorC64`, READY, `v2g-webapp-qa`. Não houve publicação nova neste turno.

Prévia local: http://127.0.0.1:3056/exemplo-rotina-resumo — apenas dados fictícios identificados; usa os componentes reais novos.

## Fatos de código

- `app/(protected)/gestor/page.tsx:124` limita a leitura às contas atribuídas, e `:160` adiciona a rotina. Tarefas/revisão existentes foram mantidas.
- `lib/backend/anuncios-do-negocio.ts:59` verifica atribuição exata antes de chamar o backend; essa fronteira não foi alterada.
- Novo rascunho junto à `components/gestor/leitura/LeituraDaConta.tsx:24`, usando o mesmo resultado, sem consulta adicional.
- `lib/gestor/resumo-mensal.ts:17` confere escopo, mês, cobertura e totais de campanhas; preserva desconhecido/zero e fonte/coleta. O texto em `:53` exige análise, próxima ação, responsável, prazo e destinatário informados pelo gestor.
- `lib/gestor/rotina-resumo-qa.ts:2` exige flag explícita e identidade de projeto/domínio/banco QA. Sem isso não apresenta o recurso.
- Não cria nem conclui tarefas, não salva relatório, não altera banco e não envia. O aviso de rascunho temporário é visível. Troca de escopo/coleta recria o estado do formulário.

## Provas e limites

16 testes novos passaram. Tipagem e build webpack completos passaram. Turbopack padrão falhou por junction externa de dependências; sem alteração de configuração como remendo. Verificações de runtime local: bancada 404 no build e rota de operador sem sessão redirecionada. Detector de UI sem apontamentos.

Chrome desktop e 390 px: revisão/cópia funcionaram, alteração desmarcou a confirmação, sem transbordamento horizontal. Viewport restaurado e prévia deixada aberta. Sem credencial real no servidor local.

**Não provado:** uso desta versão pela conta própria do Cauã, números reais do Dúú neste novo componente publicado, entrega de resumo à Piligrin, persistência/histórico nativo dos resumos, aceite de canal/prazo mensal. Testes locais e a prévia fictícia não encerram esses itens.

## Próximo passo

Victor revisa a prévia/pacote; após aprovação, publicar e configurar exclusivamente a QA e conferir com sessão/atribuição legítimas do Cauã. O resumo real do Dúú deve conservar conta/período/fonte. Mensal completo depende do fechamento e da cobertura; novembro aberto não vira fechamento final. Rotina detalhada e critérios estão em `ROTINA-OPERACIONAL.md` e `PACOTE-PARA-REVISAO.md`.

Nenhum commit, push, merge, deploy, migration, papel, cobrança, envio, anúncio ou produção alterado. Nenhuma mensagem enviada a Cauã, Matheus ou Elizabeth por consequência deste bloco. Alterações alheias preservadas.
