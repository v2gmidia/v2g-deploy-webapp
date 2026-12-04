# Dúú — prévia local de montagem HTML

Pedido de Victor: refazer a proposta do Dúú com um modelo barato em HTML e mostrar o resultado antes de decidir se esse caminho vale a pena. Não instalar gerador, publicar, gastar em imagem ou alterar produção.

## Contrato desta peça

- Uma arte quadrada 1080×1080; HTML/CSS com texto editável.
- Identidade do anunciante Dúú: roxo #2b1b3f, lilás #e9b7f9 e verde #bacc9e. Não aplicar o sistema visual da interface V2G ao anúncio.
- Logo atual integrada ao roxo plano, sem contorno branco nem círculo aparente. Recorte por CSS da região interna do arquivo, sem redesenhar a marca ou criar transparência fictícia.
- Materiais próprios intactos. Região direita da arte de referência é recortada por CSS para os produtos; não é uma foto limpa nem uma fotografia nova. Mãos/cenário já pertencem a essa arte existente.
- Chamada em Oswald condensada, aproximação da aparência da peça campeã; não afirmar a fonte exata. Fonte obtida do repositório oficial Google Fonts, licença OFL local.
- Copy preservada: “Tenha Dúú Gomes no seu estabelecimento”; “Chope de vinho para bares e pontos de venda.”; “Peça condições para revenda”; “Beba com moderação.”. Caixa alta é apresentação CSS.
- Sem nota de pesquisa, autoria técnica, ID, preço, telefone, site ou promessa nova na peça.
- Página auxiliar responsiva apenas para avaliação local. Sem envio de formulário, acesso a banco, credenciais, provedor de imagem ou geração de copy.

## Fontes

`materiais.json` conserva origem e SHA das cópias. Materiais originais: `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/duu-imagem-openai-jev-19-11/materiais/`. O PNG gerado anteriormente pela OpenAI não entra nesta composição.

## Prova e limites

- Imagens e fontes carregadas; corpo da peça conferido em 1080×1080, sem overflow dos quatro blocos de texto.
- JPEG real 1080×1080 em `Duu-Gomes-template-HTML.jpg`; prévias desktop e mobile separadas. A exportação PNG por captura CDP falhou duas vezes por timeout e foi abandonada; o JPEG foi obtido pela captura documentada do navegador. Não é PNG nem exportação sem perdas.
- Capturas desktop1366×1200 e mobile390×1000; viewport original restabelecido ao fim. No mobile, a nota explicativa fica abaixo da primeira dobra, por rolagem; a peça inteira aparece acima dela.
- Verificador de design executado uma vez em modo degradado (parsers ausentes). Avisos de paleta/tipografia/tamanhos fora de DESIGN.md global são esperados: o anúncio tem identidade do Dúú. Isso não equivale a teste automático completo de contraste.
- Zero chamadas de IA de imagem ou texto nesta construção. Processamento local e trabalho de montagem/revisão não foram precificados; não afirmar custo total zero ou automação genérica instalada.

## Arquivos e avaliação

`arte.html` e `arte.css`: composição final; `previa.html`: visualização com contexto; `server.mjs`: servidor limitado aos arquivos desta prévia em 127.0.0.1:3072, sem acesso externo. Originais e aplicativo preservados.

Próximo ato: Victor avalia esta peça. Só se aprovar o caminho, discutir o modelo reutilizável e materiais necessários por cliente. Não há autorização implícita para instalar ou publicar essa funcionalidade.
