# Jev conduzindo a pesquisa: correção do escopo e caminhos encontrados

18/11/2026 · Central · mapeamento, sem instalação ou publicação.

## Pedido e correção

Victor observou corretamente que a coleta anterior foi conduzida pela Central no navegador. O Jev recebeu os 19 resumos e classificou os anúncios; não escolheu as buscas nem conduziu a navegação. A classificação foi real, mas não comprova pesquisa autônoma. As referências e a proposta do Dúú foram bem recebidas e permanecem preservadas.

O pedido agora é estudar como o Jev pode conduzir a pesquisa com menos intervenção e medir custo/velocidade. Não implementar por consequência do mapeamento, não instalar código externo, não gastar em geração de imagem nem publicar.

## Fatos locais, relidos

- Coletor existente: `C:/Users/victo/OneDrive/Documentos/GitHub/backend_v2g/scripts/meta_ad_library/collect.mjs:44` navega para uma busca construída pelo programa; linha55 controla a coleta e linha86 faz rolagem determinística. Não há decisão do Jev nessa navegação.
- Candidata local QA: `C:/Users/victo/v2g-deploy/webapp-criativos-qa/scripts/pesquisar-nicho-jev.mjs:46` chama o Jev sobre um lote já coletado. `lib/jev/pesquisa-nicho.ts:53` aplica corte de confiança >=0,8 na classe alvo.
- Portanto, temos transporte, classificação, cache e parser reaproveitáveis; falta o controlador da pesquisa. Não descrever o pacote anterior como um pesquisador autônomo.

## Pesquisa externa verificada em fontes primárias

### 1. Analisador específico da Biblioteca, com coleta automática

Fonte do autor: https://github.com/Andriy-Kulak/meta-ads-library-analyzer . Código: https://raw.githubusercontent.com/Andriy-Kulak/meta-ads-library-analyzer/main/src/lib/ads/scrape.ts e https://raw.githubusercontent.com/Andriy-Kulak/meta-ads-library-analyzer/main/src/lib/ads/judge.ts .

Pipeline existente: coleta por programa, descrição por Gemini e decisões estruturadas pelo Jev. A entrada parte da URL de uma Página anunciante. Não é um pesquisador por nicho pronto. O Jev não decide a navegação nesse projeto. Há cache e campos criativos; o custo completo inclui componentes além do Jev. Os números de custo/velocidade do autor não foram reproduzidos pela V2G.

O coletor também lê JSON embutido e respostas GraphQL da página. Foi apenas inspecionado como fonte; não executado ou copiado para a V2G. Não adotar sua coleta ou suas credenciais automaticamente. Seu filtro não é o corte de80% da V2G; não trocar critérios silenciosamente.

### 2. Protótipo comunitário de navegador dirigido pelo Jev

Fonte: https://github.com/TypeSafeAI/typesafe-playground/blob/main/docs/jev-browser-agent.md . Código: https://raw.githubusercontent.com/TypeSafeAI/typesafe-playground/main/lib/callJev.ts e https://raw.githubusercontent.com/TypeSafeAI/typesafe-playground/main/lib/agentLoop.ts .

O README explicita que é projeto comunitário independente, não produto oficial da TypeSafe: https://raw.githubusercontent.com/TypeSafeAI/typesafe-playground/main/README.md .

No exemplo de voos, o programa observa controles e texto; Jev escolhe uma operação e um alvo observado; o executor valida e age. Há histórico, limite de decisões, parada por repetição e verificação independente de conclusão. O exemplo real de compras tem escopo fixo; o de voos é sintético. Não há prova de compatibilidade com a Biblioteca Meta. Limites declarados incluem rolagem aninhada, frames e widgets arbitrários, relevantes para os diálogos da Biblioteca.

É uma referência arquitetural mais próxima do desejo de Victor: o Jev decide os passos, enquanto código executa as ações. Não é uma extensão pronta de pesquisa geral para instalar e prometer funcionamento.

### 3. Documentação oficial de decisões e visão

- https://docs.typesafe.ai/introduction/coding-agents : Jev recebe contexto e perguntas com respostas estruturadas; não substitui o modelo geral de um agente de programação.
- https://docs.typesafe.ai/cookbooks/function_calling : demonstra despacho de funções e argumentos de conjuntos fechados.
- https://docs.typesafe.ai/images : aceita imagens, mas o fornecedor ainda apresenta visão/Box como experimentais. Não prometer avaliação visual de produção sem prova própria.
- https://docs.typesafe.ai/confidence : confiança e probabilidade da opção são grandezas distintas. O corte atual0,8 é de confiança na classificação, não nota de desempenho ou probabilidade de conversão.

## Desenho recomendado para a V2G — proposta, não implementação

1. Entrada: nicho e público confirmados; termos de pesquisa fornecidos pelo contexto versionado. Jev pode escolher entre termos candidatos; não presumir geração livre de consultas pelo classificador.
2. Executor restrito à pesquisa pública da Biblioteca: fornece ao Jev apenas controles de pesquisa/filtro/navegação admissíveis e elementos observados. Sem acesso à BM, anúncios editáveis ou informações privadas da sessão.
3. Jev decide a próxima busca, filtro, referência a abrir, continuar/encerrar; código valida e executa. Registrar cada decisão e ação para comprovar autoria. Não retomar escolha manual da Central disfarçada de automação.
4. Reutilizar parser, transporte e cache próprios. Salvar ID, URL, anunciante, datas, consulta, recorte e decisões. Se houver bloqueio, ausência de fonte ou resultado vazio, registrar cobertura incompleta.
5. Classificar pertinência e características separadamente. Manter o corte >=80% declarado; não chamar confiança de chance de sucesso. Avaliação visual precisa de teste específico; descrições de outro modelo têm custo separado e origem explícita.
6. Cruzar aprovadas com Dúú; apresentar direção antes de gerar. Arte futura via ChatGPT/OpenAI, sem HTML como peça final. Materiais de terceiros não se tornam automaticamente entradas do gerador.
7. Novos nichos reutilizam a mesma rotina por perfil/versão; referência antiga requer revalidação datada, não autorização eterna do cache.

## Próxima prova para decidir implementação

Um ensaio pequeno e separado, somente pesquisa QA, sem imagem gerada: Jev deve escolher as ações e coletar referências com fonte recuperável. Comparar pertinência, tempo total, consumo de todas as chamadas, repetições e intervenções humanas com o lote de19 já observado. Interromper ao repetir ações sem progresso; não comprar créditos nem ligar novos provedores por consequência desta pesquisa.

Critério de sucesso: histórico demonstra que as decisões de busca/navegação vieram do Jev, fontes são verdadeiras, custo/tempo medidos e resultado útil para o Dúú. Código lido e publicidade de terceiros não bastam para declarar que é mais barato, mais rápido ou que já funciona na V2G.

Nenhuma aplicação, banco, ambiente, chave, n8n, produção, anúncio ou geração paga alterados neste bloco. Não houve execução de código dos repositórios externos nem nova chamada paga de IA. Não se aplica suíte de produto a este mapeamento documental.
