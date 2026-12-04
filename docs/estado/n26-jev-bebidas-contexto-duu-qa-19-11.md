# Bebidas no catálogo de pesquisa e proposta Dúú ligada ao Jev — QA

19/11/2026. Responsável: Central. Escopo autorizado por Victor: catálogo bebidas,
referências no contexto do Dúú, deduplicação e revisão antes de gerar. Produção,
anúncios e geração paga não foram alterados. Nenhuma migração ou escrita Supabase.

## Resultado observado

- `ia/backend-qa`, versão **9dddd2391095**, saúde 200 e esquema sem pendências.
- O catálogo usual continua com **8 nichos operacionais**. A leitura autenticada
  com `X-V2G-Finalidade: pesquisa` inclui **bebidas-revenda**, totalizando 9.
  A entrada declara `somente_pesquisa: true`; não libera montagem de campanha.
- Sem token ou com token inválido: 401. POST /nichos: 403.
- `ia/jev-pesquisa-qa` reconheceu a inclusão REAL de bebidas no catálogo remoto,
  com `baseline:false, novos:[bebidas-revenda]`. Criou **uma tarefa**, reaproveitou
  a pesquisa Linux real `03aed2b2-d929-40e6-acd1-649ee126aa47`, com **3 fontes**,
  **zero chamadas novas** e nenhuma geração de imagem.
- Novo reinício conferido: mesmo volume `e4718b48-9603-41f9-8505-40512c208b0b`,
  uma tarefa, três referências, `chamadasNoVolume:0`, apta para proposta.
  A prova isolada de catálogo permaneceu separada da fila real.
- `ia/gerador-qa`, versão **6a138a42817d**, saúde 200: fontes, vínculo, PNG e JPEG
  do Dúú conferidos; `referencias_jev` com três entradas em `proposta_pendente`.
- GET autenticado `/contextos/9cb85308-02cc-4ce7-bacf-15be77f9ba5e/referencias-jev`
  retorna a proposta e reconfere o cadastro e os materiais atuais. Sem token ou
  token inválido: 401. Outro negócio: 404. POST: 405. `Cache-Control: private, no-store`.
- Aprovações e pedidos nominais de geração continuam em zero. Paid, worker de
  imagens e escrita HTTP permanecem OFF. A proposta NÃO é `ContextoAprovado` e
  NÃO constitui consentimento de IA, autorização de custo ou decisão do Cauã.

## Distinção resolvida na revisão

A primeira candidata colocou um documento incompleto na base operacional.
Nove verificações reprovaram: parâmetros e ângulos necessários a campanhas não
podem ser inventados para cadastrar um nicho de pesquisa. Essa candidata não
foi publicada. A solução final descobre documentos em `knowledge/pesquisa/` e
os oferece somente para a finalidade de pesquisa; a base operacional foi preservada.

Código: candidata `C:/Users/victo/v2g-deploy/backend-jev-catalogo-qa`,
`src/knowledge/loader.py:71`, `src/api/rotas.py:4430`, `src/api/modelos.py:598`.
O documento de bebidas não é aceito por `carregar_nicho` operacional; teste positivo
da pesquisa e negativo de campanha em `tests/unit/test_jev_catalogo_qa.py`.

## Origem e reaproveitamento

Artefato público revisado: SHA-256
`b5e3a2fd98cd85d817067672a2bbe2f25150e1eb51662710114ffa6af4712129`.
Mantém contexto, tarefa original, datas, fontes e custo histórico. A importação
se chama `reaproveitada`, sem fingir uma pesquisa executada remotamente agora.
Integridade, recorte, três anunciantes distintos, pertinência >=80%, URL canônica,
imagem observada e janela de 30 dias são exigidos. Nenhuma chamada histórica é
recontada como nova chamada no volume. Expiração não provoca repetição automática.

Fontes observadas em 19/11/2026: Elsuko 1794269468364662 (97%), Casa Lima S.
2224229575169489 (87%), Moinho Graciema 1473274170863178 (100%). Percentual é
pertinência ao recorte B2B, NÃO resultado comercial. Sem cópia da mídia dos anunciantes.

Código na candidata `webapp-criativos-qa`: `tools/jev-worker-qa/src/fila.mjs:109`,
`src/reaproveitar.mjs:30` na mesma pasta e `src/cli.mjs:28`.

## Ligação ao contexto: limite exato

É um snapshot versionado de PROPOSTA no serviço separado do gerador, com logo,
arte própria, cores e contexto nominal do Dúú. Não altera o manifesto anterior
de execução, não insere aprovação e não faz upload de materiais à OpenAI.
Novas referências não substituem esta proposta silenciosamente. Execução futura
continua exigindo revisão, pré-voo e autorização próprios.

Manifesto da proposta:
`e206575c379b3409c27a94ce004c73db55760b591ae59fc847713ee0b664f475`.
Código selado: `docs/qa/jev-bebidas-contexto-19-11/gerador-contexto-jev/geracao_qa_estrutura.py:234`
e `:264` na candidata WebApp. A fonte SQL existente permanece SELECT-only e o
Storage é somente GET; não foi inferida identidade, sessão ou aprovação humana.

## Validação e retorno

- Backend: **3.105 passed, 10 skipped**, 9 avisos legados; Ruff e mypy (178 fontes) limpos.
- Gerador: **26 testes + 18 subtestes**, Ruff/mypy; build Linux e importação real do contexto sem rede aprovados.
- Worker: suíte de **31 testes** passou; após o ajuste do cabeçalho, **15 casos focados** passaram.
  Três provas Linux de reaproveitamento/reabertura/recusa também passaram sem rede.
- Três pacotes Linux construídos. Retornos dos três serviços copiados para
  backup privado, bytes dos arquivos restaurados/conferidos localmente. Isso é
  prova de recuperação de código, não ensaio de recuperação do banco remoto.
- Não se afirma novo aceite pela sessão da Piligrin/Cauã nem nova imagem.

Artefatos finais na candidata `webapp-criativos-qa/docs/qa/jev-bebidas-contexto-19-11/`:
`manifesto-pacotes.json`, `backend-publicado-prova.json`, `gerador-publicado-prova.json`,
`proposta-duu-validada-qa.json`, `jev-reinicio-sem-duplicatas.jpg`, `PROPOSTA-DUU.md`,
`PROPOSTA-DUU.html` e `proposta-duu-jev-qa.jpg`. Prévia de revisão local:
http://127.0.0.1:3061/proposta. Esta tela é o briefing, não uma arte HTML para anúncio.

Ocorrência operacional: o Easypanel lembrou a aba de ambiente durante uma troca
de serviço e uma leitura da ferramenta incluiu valores privados. Não foram
reproduzidos nos artefatos; a navegação foi corrigida, nenhuma credencial foi
alterada e as variáveis privadas da sessão de controle foram descartadas. Helper
privado de prova encerrado; a prévia restante é apenas leitura, sem credenciais.

## Próxima ação

Planilha existente atualizada e relida: Visão geral C10,D10,F10,G10 e Novembro —
execução I11:L11. Oito valores e notas conferidos integralmente; histórico,
responsável, formato WRAP, validações e estado nativo Em andamento preservados.
Nenhuma geração ou revisão humana foi marcada como concluída por esses registros.

**Victor:** revisar título, chamada e direção visual em PROPOSTA-DUU. Antes de
qualquer nova imagem, confirmar a tentativa e seu custo no bloco próprio.
**Central:** preservar proposta/fontes até essa revisão; sem nova pesquisa,
geração, produção ou anúncios por consequência deste fechamento.
