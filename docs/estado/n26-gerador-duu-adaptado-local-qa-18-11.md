# Gerador Dúú — adaptação local para QA pronta para revisão

**18/11/2026.** Bloco autorizado: adaptar o contexto do Dúú, usar materiais existentes, testar só para QA e mostrar antes de geração paga. **Resultado: implementado e testado localmente; não instalado/publicado na QA.**

## 0. Próximo passo e parada

**Victor revisa o [pacote](C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/geracao-duu-contexto-v3/README.md).** Depois, em bloco separado, Central prepara backup/restauração e instala/publica somente QA, ainda OFF. Há **uma tabela proposta**, sem alteração remota neste bloco. O runtime estrutural que já estava publicado foi preservado.

A primeira imagem real continua separada: conferir PNG canônico já salvo, registrar pedido e aprovações legítimas de fontes/uso/custo, estimar entrada+saída e reservar; depois autorização explícita de uma tentativa paga. US$1 é teto nominal proposto, não gasto autorizado nem hard cap externo comprovado. Não criar decisão em nome de Cauã.

## 1. O que foi construído — FATOS de código

Backend candidato isolado: **C:/Users/victo/v2g-deploy/backend-duu-contexto-qa/**. Os quatro módulos de origem no backend_v2g continuam com os hashes iniciais; nada foi transplantado para a pasta original.

- src/imagem/geracao_contexto_proprio_v3.py:31 e :105: novo contrato/loader de aprovação persistida para materiais próprios de indústria de bebidas. SELECT-only; confere dono/pedido/hash/versão, marca/respostas vigentes, central/nicho revisados, consentimento específico e custo integral. Ausência/expiração/revogação/divergência negam.
- src/imagem/geracao_contrato.py:138, :177 e :269: material próprio de revisão tem origem, bucket, caminho, MIME e tamanho tipados; contexto v3 separado. V2 continua barbearia com referência pública. Prompt mantém logo atual e rótulo real, sem herdar marca antiga ou inventar site/preço.
- src/imagem/geracao_jobs.py:71 e :81: snapshot V3 revalidado antes de ler; JPEG real preservado, referência antes do logo, hash/MIME/tamanho conferidos. Não normaliza nem altera o arquivo.
- src/imagem/geracao_storage.py:114: referência no bucket privado **creative-review**, vinculada à revisão do mesmo negócio/dono. Logo e saída continuam no **v2g-midia**. Não aceita URL pública ou outro caminho.
- src/api/geracao_app.py:175: montagem nominal QA aceita contexto v2 ou v3, mantendo IDs e aprovação de custo/teto da política. Com provider OFF continua apenas consulta, sem construir cliente pago.
- geracao_contexto_proprio_v3.py:213: hash de aprovação normaliza datas em UTC. Defeito descoberto pelo ensaio: row_to_json com fuso da conexão produzia outro hash do mesmo instante lido por REST; corrigido só na prova V3, sem alterar a V2.

WebApp candidato: **C:/Users/victo/v2g-deploy/webapp-criativos-qa/**, quatro arquivos ajustados e um novo, onze fontes ao todo contando backend/teste, listados em manifesto-revisao.json.

- lib/criativos/geracao/prova-propria-v3.ts:12, :21, :66: opção **V2G_CREATIVE_OWNED_CONTEXT_QA_ENABLED** default OFF; exige projeto QA exato e Dúú nominal. Só depois de sessão/dono/negócio corretos usa leitura administrativa de aprovações. Relê logo e referência vigentes.
- lib/criativos/geracao/contrato-fila.ts:18: prova V3 de materiais próprios separada da prova de catálogo V2; recusa campo público enxertado.
- app/(protected)/criativos/geracao-actions.ts:60 e lib/criativos/geracao/imagem-privada.ts:51: andamento/imagem exigem a expectativa persistida e prova igual; sem aprovação/prova, não oferecem o resultado nem submeter pelo contexto.
- Tipos e parser de backend aceitam V3 válido; não aceitam prova arbitrária.

**INTERPRETAÇÃO:** isso remove localmente a incompatibilidade técnica de usar materiais próprios do Dúú. Não remove a necessidade de revisar/aplicar o pacote e registrar aprovações reais antes de executar.

## 2. Dados/materiais preservados

Nenhuma escrita em QA remoto ou produção. Mesmo vínculo legado **piligrin-duu**, business 9cb85308-02cc-4ce7-bacf-15be77f9ba5e. Não foram criados clientes, briefings, jobs ou aprovações no ambiente real.

A arte JPEG existente da revisão 0b22f424-f70b-457f-845e-c37bb50ddb5f entrou no ensaio local sem alteração. SHA256 **0c0d48fdc3e3515f730226b6988d8b363ac854423bbb4c6bbb1c53a3ef24901c**, 484499 bytes, confere com a preparação anterior.

Logo canônico continua creatives 36d205ec-8daf-4eb8-a5b0-0faa3a315c1d, caminho/hash PNG existentes no cadastro. **Os bytes desse PNG ainda não foram baixados nesta prova.** O ensaio usa logo sintético declarado; o JPEG original do Victor permanece material de revisão, sem tratá-lo como o mesmo arquivo PNG.

Briefing, paleta, estado inteiro do RJ e ausência de site continuam os da preparação anterior. Os rascunhos central/nicho/copy estão em documentos-propostos/, sem revisor ou data de aprovação inventados. preparacao-duu-sem-aprovacao.json mantém IDs de pedido/aprovação/custo, consentimento, estimativa integral e reserva **null**.

Não transformar aprovação manual da arte em consentimento IA ou publicação. R$3 mil de mídia permanece separado do custo da geração.

## 3. Persistência proposta — não aplicada

estrutura-proposta-qa.sql cria somente **creative_generation_owned_context_approvals**, com RLS, nenhuma permissão de cliente e somente SELECT para o runtime. Liga pedido v1 ao dono/negócio e exige manifesto V3; aprovação imutável exceto revogação; custo exclusivo por pedido. Não remove/reescreve pedidos v1/v2, jobs, biblioteca ou revisão.

A escolha de pedido básico v1 é apenas compatibilidade do briefing já existente, **não fallback para o contexto genérico v1**. A montagem QA exige aprovação/contexto **V3 de materiais próprios**, ou permanece indisponível.

SQL foi aplicado apenas em PGlite descartável. Retorno proposto recusa remover a estrutura se contiver evidências. Não há migration remota registrada e não foi necessário backup novo neste bloco sem escrita remota.

Fonte oficial consultada para RLS/ACL: https://supabase.com/docs/guides/database/postgres/row-level-security ; changelog consultado em https://supabase.com/changelog.md, sem upgrade de SDK/CLI.

## 4. Validação e limites

| Prova | Resultado |
|---|---|
| Área Python final | **102 aprovados**, incluindo **56 V3**; testes de rede negada, contexto/arquivo/consentimento/custo/cliente e dois fusos |
| WebApp, regressão existente | **25 aprovados**, leitura real, ponte/fila/revisão/retorno em portas de laboratório |
| Integrado SQL/Python/TS | **13 conferências**, DDL real em banco descartável, hash de aprovação idêntico entre linguagens, gates QA/prod, imutabilidade, revogação, replay |
| Ruff | src e teste V3 aprovados |
| Mypy | Cinco módulos de produto e teste V3 aprovados |
| WebApp | typecheck e build final aprovados; compilação5.9s,TypeScript13.7s |
| Ampla anterior | **3232 aprovados,9 ignorados,9 avisos**, anterior à correção final UTC e dois testes de fuso; deltas conferidos nos102 atuais |

O provider do ensaio integrado é **instrumentado e não OpenAI**; produz apenas PNG técnico em Postgres descartável. IDs, aprovações, custos e logo são sintéticos e declarados, sem qualquer sessão/registro remoto. O estado simulated=false é só exigência do contrato do dispatcher real exercitado no harness; não significa geração ou publicação real. Banco descartável fechado ao terminar. **Zero chamadas OpenAI, zero imagens reais novas.**

O ensaio prova uma tentativa instrumentada mesmo após replay; não mede qualidade estética, custo real, autorização humana ou sessão real do Cauã. Esses são aceites futuros.

A candidata inicialmente não continha scripts/docs/infra usados por testes antigos: completado scaffold de fontes, sem afrouxar testes. A primeira compilação completou código, mas expirou no TypeScript; a bancada Python estava dentro da varredura do WebApp. Movida para fora, com alvos absolutos conferidos; build completo passou depois. Varreduras amplas adicionais de pytest/mypy foram interrompidas para não manter consumo repetitivo; não há veredito verde inventado dessas execuções. Os comandos finais específicos concluíram.

Nenhum processo desta bancada ficou em execução após os testes. Nenhuma recorrência/automação criada.

## 5. Evidências e revisão

Pasta **C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/geracao-duu-contexto-v3/**:
README.md, manifesto-revisao.json, preparacao-duu-sem-aprovacao.json, alteracoes-backend.patch, alteracoes-webapp.patch, estrutura/retorno-propostos, documentos-propostos/, conferencia integrada e build-final.log.

Hashes de fontes e bases no manifesto. Patches são diferenças para revisar, não foram aplicados ao backend original nem publicados. A configuração Next usada pelo build foi restaurada ao conteúdo original pelo verificador.

Planilha existente: Visão geral C10/D10/F10/G10 e Novembro — execução I12:L12 atualizados, oito células relidas; notas/histórico/validação/chips/formato preservados, responsável e estado **Em andamento** mantidos. Verificação de valores/metadados; encaixe visual nativo da linha não foi novamente certificado.

## 6. Limite final

**Pronto para revisão local para QA.** Sem banco remoto, deploy, commit/push/merge, novos segredos ou alterações em produção, Meta/verba, cobrança/envio, n8n e páginas legais. Paid/worker e nova opção QA não foram ligados.

Responsável pelo próximo bloco: **Central**, após revisão/autorização da instalação QA; prova de término: estrutura/código instalados fechados, dados/isolamento preservados, sem imagem paga. A tentativa real e revisão pela sessão do Cauã permanecem blocos posteriores.
