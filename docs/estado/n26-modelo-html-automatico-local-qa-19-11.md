# Modelo automático HTML — candidata local QA — 19/11/2026

## Resultado

Pacote implementado em `C:/Users/victo/v2g-deploy/webapp-modelo-html-qa`, isolado do código compartilhado. Ainda não publicado, sem commit/push. Nenhuma alteração em produção, banco ou Storage; geração paga não acionada.

Cadeado e quatro requisitos: cadastro concluído, logo, cores confirmadas e foto classificada do negócio. Itens pendentes mostram explicação e ação para concluir. A agência opera a carteira sem onboarding próprio; a exigência é do anunciante. Layout HTML usa materiais existentes e exporta PNG1080²; chamada, apoio, convite e aviso editáveis com proteção contra sobreposição.

## Fatos e evidência

- `lib/criativos/modelo-html/contrato.ts`: avaliação dos4requisitos, caminhos do negócio, cores válidas e guarda exclusiva de QA.
- `da-sessao.ts` e `servico.ts` na mesma pasta: sessão/titular/negócio, SELECT explícito, Storage restrito aos materiais validados, reconferência de snapshot e bytes.
- `app/(protected)/criativos/ModeloHtml.tsx`: checklist, cadeado, estados de montagem/erro, PNG e retorno ao envio manual já existente.
- 21 novos testes passaram. Regressões pertinentes de galeria, marca e onboarding executadas; não toda a suíte. Build webpack final passou compilação/TypeScript/55páginas/traces. `docs/qa/modelo-html-local/build-final.log` na candidata.
- Chrome: montagem/download, largura móvel390, textos excessivos recusados sem perder campos. Revisão independente encontrou1P2 no apoio; corrigido e verificado como resolvido.
- Leitura QA do negócio `9cb85308-02cc-4ce7-bacf-15be77f9ba5e`: logo e cores presentes, nenhuma foto de identidade ativa. Dúú real deve permanecer bloqueado até cadastrar foto adequada.

## Limite da prova

Prévia/testes com fixtures locais explícitas. Não comprova integração autenticada publicada. Foto visual da bancada é crop de arte anterior, não foto cadastrada nem fallback. Modelo não remove fundo, gera fotografia ou afirma desempenho. Não foi adicionada política de cota comercial. Habilitação externa e flags pagas não foram alteradas.

## Próximo passo, responsável e aceite

Victor: revisar `http://127.0.0.1:3075/exemplo/modelo-html?estado=bloqueado` e a opção “Ver cadastro completo”. Depois de autorização nominal para publicar QA, Central incorpora apenas o manifesto, publica QA e comprova pela sessão real da Piligrin o cadeado por foto, montagem com foto adequada e envio manual à revisão. Sem emendar publicação automaticamente.

Entrega detalhada e pacote: `C:/Users/victo/v2g-deploy/webapp-modelo-html-qa/docs/qa/modelo-html-local/REVISAO.md` e `pacote-revisao-modelo-html-qa.zip`. Capturas e manifesto na mesma pasta. Código principal compartilhado preservado; não substituir a árvore inteira pela candidata.
