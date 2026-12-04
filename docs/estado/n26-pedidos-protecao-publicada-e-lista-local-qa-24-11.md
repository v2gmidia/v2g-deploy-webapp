# Pedidos: proteção publicada e histórico limitado preparado — QA, 24/11/2026

## Publicação concluída

Autorização específica de Victor: revisar/publicar a proteção somente QA, conferir pelo operador e continuar pendências comerciais, com cobranças/envios OFF e produção preservada.

- QA `prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn`: novo deployment `dpl_F9JmmzCRZKUg9XfaPxCZAumq3eyX`, READY e alias `v2g-webapp-qa.vercel.app` conferidos.
- Base `dpl_CjnEvYiW7NHxSp7xmd3pzCgJRKJX`: 693 fontes no manifesto, uma alterada e 692 preservadas. Única mudança publicada: helper de identidade das quatro actions em app/(protected)/pedidos/actions.ts exige e-mail confirmado e papel interno obtidos de getUser antes do admin.
- Fonte publicada tem SHA-256 `ac0564e2fab98568c3b4d89da68724a291ecb29263735085918feb19961f9c63`; upload por digest e build concluídos. A resposta da leitura remota do arquivo veio truncada; não alegar comparação integral remota de conteúdo.
- 16 testes locais e tipos da fonte revisada aprovados no bloco anterior; não repetidos sem alteração. Compilação remota até READY.
- Sessão legítima do operador, já aberta por Victor, recarregada em /pedidos: dois pedidos fictícios anteriores permanecem aguardando pagamento; lista assistida vazia e formulário não submetido. Captura completa registrada. Não houve aprovação real nem simulação de identidade.
- Oito controles OFF antes/depois. Produção continua em `dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t`. Nenhuma configuração de produção alterada.

## Pendência independente avançada localmente

Pedido assistido acima de cem linhas era truncado sem aviso. Busca agora até 101, exibe cem, sinaliza existência de mais pedidos e desempata por id. Somente page.tsx alterada em relação à publicação acima; outras 692 fontes iguais. Documentos da linha de detecção não são consultados nem exibidos.

6 testes novos + 8 regressões e tipos aprovados, detector sem achados. Bancada isolada com CSS/texto reais; confirmação visual final mobile inconclusiva por falha de captura após correção do fallback de fonte da bancada. Não reiterar tentativas neste bloco. Viewport restaurado, aba e servidor temporários encerrados. Esse aviso ainda não foi publicado.

## Evidências

Candidata C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11:
- docs/qa/pedidos-operador-acoes-24-11/manifesto-publicacao.json, resultado-publicacao.json, pedidos-operador-publicado.jpg.
- docs/qa/pedidos-lista-assistida-24-11/REVISAO.md, resultado-local.json, page.tsx.before e previa-local.html.
- scripts/conferir-pedidos-lista-assistida.mjs.

## Limite e próximo passo

Proteção publicada/conferida somente QA. Não há prova nova de pagamento, e-mail entregue, NFS-e, assinatura ou acesso financeiro. Nenhuma cobrança/envio, banco/migração, Git ou produção modificados. Não chamar Pedidos de extrato integral do Asaas ou livro-caixa.

Central: concluir revisão visual do aviso local antes de nova publicação. Gabriel/contabilidade V2G: confirmar fonte fiscal F1–F6. Victor: representação e anexo específico da primeira contratação válida, quando disponíveis. Sem nova necessidade imediata de login ou dado privado.
