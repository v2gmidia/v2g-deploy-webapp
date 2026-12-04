# Importação de agências e CNPJ alfanumérico — 02/12/2026

Estado local. A entrada **Mais um cliente** está em `/exemplo/vagas-agencia`, no checkout `webapp`. A contratação oficial com handoff da LP está no checkout `webapp-percurso-oficial-git-24-11`. O pacote publicado da agenda do Cauã tem seu [próprio registro](./agenda-externa-conciliacao-27-10.md).

## Entrada em lote

- Fixados `papaparse@5.7.0` (MIT) e os tipos de desenvolvimento `@types/papaparse@5.5.2`. A integração usa `parse` para texto já colado, com `dynamicTyping: false` e escolha do delimitador. No pacote instalado, `papaparse.js` traz `CsvToJson` na linha 101, remoção de BOM na 158 e detecção de delimitador na 1274. [Código upstream](https://github.com/mholt/PapaParse) e [documentação de `parse`](https://www.papaparse.com/docs).
- Na comparação com as mesmas entradas, um nome avulso com vírgula, a lista de 20 nomes e o TSV simples com ID `000123` já funcionavam. CSV estruturado antes virava texto no nome. Aspas envolvendo tabulação ou ponto e vírgula deslocavam as células. Agora o parser respeita aspas, aspas escapadas e quebras dentro delas. O cabeçalho reconhecido permite importar a coluna Documento, mantendo zeros de documentos e IDs.
- [Parser](../../lib/agencia/entrada-em-lote.ts) e [prévia](../../components/agencia/EntradaEmLote.tsx). O botão **Mais um cliente** abre outro campo. A revisão sinaliza nomes repetidos e bloqueia a confirmação até corrigir ou limpar um documento inválido. O documento válido preenche a ficha. A conta identificada preenche o campo da mesma plataforma no briefing.
- Chrome, com dados fictícios. A revisão mostrou 20 clientes, dois avisos de nome repetido, o documento inválido e o botão de confirmação desabilitado. Corrigi o documento e um dos nomes e confirmei os 20. A ficha do Estúdio 1 recebeu `00ABC34501DE56`, o briefing de Google Ads recebeu `000001` e a Mesa simulada mostrou Estúdio 1 às 16h30, 1 reunião marcada e 1 a realizar. O link do site estava clicável no briefing.
- Persistência da carteira e do briefing dessa prévia é em memória. Validação de capacidade e vínculo neste ensaio são da prévia. A próxima prova de agências depende da gravação autenticada no servidor por agência e anunciante, com repetição da confirmação sem duplicar registro.

## Contratação e handoff da LP

- Fixado `cpf-cnpj-validator@2.1.2` (MIT). O [contrato do WebApp](../../lib/contratacao/documento-contratante.ts) reutiliza apenas `cnpj.isValid` e `cnpj.format`, em `dist/index.cjs` do pacote instalado. As funções `cnpjDigit`, `format` e `isValid` ficam nas linhas 13, 47 e 53. O CPF conserva o validador numérico existente. O WebApp passa o CNPJ ao pacote já sem pontuação da máscara, em ASCII maiúsculo, com os dois últimos caracteres numéricos. [Código upstream](https://github.com/carvalhoviniciusluiz/cpf-cnpj-validator) e [exemplo oficial da Receita](https://normas.receita.fazenda.gov.br/sijut2consulta/anexoOutros.action?idArquivoBinario=76195#page=3).
- Antes, o validador comum rejeitava letras e os campos de documento abriam teclado numérico. O CNPJ agora aceita o exemplo `12.ABC.345/01DE-35`, com ou sem máscara e em minúsculas. O CPF continua com 11 dígitos e os caracteres fora do formato são recusados. As telas de ficha, cadastro e compra, pagamento e pedidos usam o contrato comum. A conciliação da agenda legada usa o mesmo documento canônico na comparação.
- [Migração local](../../supabase/migrations/20261202153414_cnpj_alfanumerico_webapp.sql). Mantém as colunas de texto, o tipo gerado, o vínculo por ID, as permissões e as migrações históricas. Atualiza o corpo do validador SQL e as quatro restrições de formato de pedidos, reuniões, evidência manual e `commercial_leads_v1`. O arquivo é idêntico nos dois checkouts. Antes de instalar, conferir as dependências do banco de destino. O caminho legado da LP permanece com o contrato numérico dele.
- O teste `scripts/conferir-cnpj-alfanumerico-lp.mjs` no checkout oficial usou o validador e o assinador da LP, a rota de entrada real do WebApp e Postgres descartável. `00ABC34501DE56` ficou idêntico no lead, no contexto assinado e no pedido, com as duas unidades e o ID de origem preservados. A reprise devolveu os mesmos IDs do lead e do pedido, com uma linha de cada. O ensaio instalou a candidata comercial e o DDL/RPC publicado da LP no banco descartável, sem as guardas de contagem específicas dos dados de produção.
- Passaram 57 testes dirigidos de agência, documento e agenda, 10 testes SQL da cadeia legada, 4 do percurso oficial incluindo o handoff, a tipagem nos dois checkouts e o build isolado da prévia. O manifesto ganhou a entrada da migração deste trabalho. O checkout da prévia já tinha duas migrações anteriores fora da lista. A prova do CNPJ usa o SQL descartável, pois o manifesto não valida os corpos das funções.
- A integração de CNPJ permanece local. O cadastro de cliente no Asaas Sandbox passou na leitura da API. A coleta pública de CNPJ pela LP, o pagamento com esse documento e a emissão fiscal ainda precisam de provas próprias.

### Retorno da LP em 02/12

A prévia `preview-cnpj-agencia.html#pre-cadastro` passou no Chrome na frente da LP. A solicitação usa o campo `cnpj` e o UUID `solicitacao_id`. No handoff assinado, os mesmos valores chegam em `data.cnpj` e `reference`. O formulário público usa `agencia`. Para ligar a entrada comercial, falta o alinhamento com `negocio`, `perfil`, `quantidade_anunciantes` e `nomes_anunciantes` exigidos por `api/_comercial-interesse.js`. A agência é a contratante. Os anunciantes são declarados separadamente.

O WebApp projeta `pedido.cnpj` em `cpfCnpj` ao preparar o pagador do Asaas. `externalReference` usa `pedido.id`. O ensaio descartável anterior já provou a preservação de `00ABC34501DE56` até o pedido. A prova da API Sandbox abaixo fecha a leitura do cadastro do pagador. Checkout e emissor continuam com aceite próprio. [Matriz da LP](../../../lp/docs/matriz-cnpj-alfanumerico-entrada-2026-12-02.md).

### Prova autenticada no Asaas Sandbox em 02/12

O cliente fictício **V2G Teste CNPJ Alfanumérico 02-12**, ficha Sandbox `10221525`, foi localizado pela API e relido pelo ID canônico. A resposta autenticada preservou exatamente as letras maiúsculas e os zeros à esquerda. [Ficha de teste no Sandbox](https://sandbox.asaas.com/customerAccount/show/10221525) · [Referência do GET de cliente](https://docs.asaas.com/reference/recuperar-um-unico-cliente).

| Consulta | HTTP | ID | `cpfCnpj` |
| --- | --- | --- | --- |
| `GET /v3/customers/cus_000010221525` em `api-sandbox.asaas.com` | `200` | `cus_000010221525` | `00ABC34501DE56` |

O cliente já existia no painel. A evidência comprova persistência e leitura do cadastro. A criação de cliente pela API, o checkout do pagador, a confirmação de uma cobrança e a autorização fiscal seguem como verificações separadas.

### Próxima venda assistida com link individual

Em 02/12, Victor orientou simplificar a cobrança para o comprador receber e abrir um link. O checkout hospedado já recebeu Pix e confirmou um pedido por webhook no Sandbox em 08/10. Depois o produto mudou para pagamento dentro do WebApp. Essa jornada passou a incluir contrato, cartão com 3DS, recorrência, confirmação financeira e liberação de acesso. O teste histórico do link usou outro pagador. Em 02/12, 15 verificações locais de checkout, conciliação e isolamento de ambiente passaram. [Evidência histórica](./checkout-self-service-08-10.md).

O caminho curto é um Checkout Asaas por pedido, com valor fixo e vencimento ou expiração definidos para aquela venda. A API do Checkout hospedado permite informar `customer` para um cliente existente e `externalReference` para a referência interna. Um Link de Pagamento reutilizável cria pagador durante o preenchimento e pode duplicar o cadastro. [Checkout Asaas por pedido](https://docs.asaas.com/reference/criar-novo-checkout) · [Comportamento do Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos).

Para homologar, falta abrir um checkout para o mesmo cliente fictício `cus_000010221525` e conferir pagador, valor e pedido. O código hospedado legado envia a referência do pedido, mas ainda precisa vincular o pagador existente. Na prova financeira posterior, esperar a confirmação do Asaas e conferir o mesmo pedido, cliente e valor uma única vez. O callback indica o retorno do navegador. Um pedido pendente, cancelado ou expirado continua sem liberação. A primeira venda assistida pode ser pilotada com conferência manual da confirmação no Asaas enquanto a ponte do link para o WebApp é validada.

### Emissor

Consultas autenticadas ao mesmo Asaas Sandbox em 02/12: `GET /v3/fiscalInfo/municipalOptions` respondeu `200`; `GET /v3/fiscalInfo` respondeu `404`. Segundo a documentação, a segunda resposta indica ausência de configuração fiscal nessa conta Sandbox. A configuração do emissor efetivo da V2G é uma verificação distinta. [Informações fiscais no Asaas](https://docs.asaas.com/docs/configurar-informacoes-fiscais).

Gabriel precisa identificar o emissor e liberar o canal da contabilidade da V2G. Com a contabilidade, conferir emitente, município e inscrição, código do serviço, retenções, competência e dados do tomador. Na homologação própria, a prova é a autorização do emissor e um XML com o mesmo documento alfanumérico do tomador. Este bloco conferiu cadastro e configuração por leitura e rodou testes locais. Nenhuma cobrança, nota ou link novo foi criado.

O cadastro autenticado e a persistência da carteira seguem no [registro do ensaio local de cadastro](./n26-cadastro-agencia-servidor-qa-02-12.md).
