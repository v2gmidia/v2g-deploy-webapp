---
name: Dúú Gomes — prévia HTML local
description: Composição estática de anúncio com materiais próprios existentes.
colors:
  primary: "#2b1b3f"
  secondary: "#e9b7f9"
  tertiary: "#bacc9e"
  text: "#fff6ee"
  moderation: "#f3e8f7"
typography:
  headline:
    fontFamily: "Oswald, sans-serif"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-.02em"
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1.36
components:
  callout:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.primary}"
    padding: "22px 66px 23px 25px"
    width: "421px"
---
# Design System: Dúú Gomes — prévia HTML local
## Overview
**Creative North Star: "Marca própria, produto em cena"**
Prévia estática construída em HTML/CSS para avaliação de Victor. A identidade é do anunciante Dúú; este documento vale somente para esta pasta.
**Key Characteristics:**
- Fundo roxo contínuo, título condensado e produto à direita.
- Materiais próprios preservados, com enquadramento por CSS.
## Colors
Roxo ancora fundo e texto da chamada; lilás destaca o nome; verde distingue a chamada comercial. Os neutros claros sustentam apoio e moderação.
## Typography
Oswald local aproxima a aparência do título de referência; não é confirmação da fonte original. Título em caixa alta por CSS, com tamanhos de 49 a 103px; Archivo local em apoio, chamada e moderação.
## Layout
Prancheta fixa de 1080×1080px, escalada proporcionalmente pela largura. Mensagem à esquerda (64px), produto à direita em janela de 555px e logo em janela de 300×143px. A página auxiliar passa a uma coluna até 850px.
## Elevation & Depth
A arte usa sobreposição e gradiente roxo para integrar a imagem; não usa sombra. A página auxiliar tem sombra discreta no desktop e a remove no mobile.
## Shapes
Chamada retangular sem arredondamento; foto e logo enquadradas com overflow oculto. A logo é recortada na região interna do arquivo, sem redesenho ou transparência criada.
## Components
Título em quatro linhas, apoio em duas linhas, chamada estática com seta e aviso de moderação. A chamada não é botão interativo. `previa.html` contém somente contexto de avaliação e link para a peça.
## Do's and Don'ts
- **Do** preservar a copy, a logo atual e os arquivos próprios; origem e SHA estão em `materiais.json`.
- **Do** usar `Duu-Gomes-template-HTML.jpg` como saída JPEG final de 1080×1080, conforme `conferencia-local.json`.
- **Don't** tratar o recorte da arte existente como foto limpa ou fotografia nova.
- **Don't** aplicar a identidade da interface V2G, inventar claims ou apresentar esta prévia como gerador instalado.
- **Don't** inferir produção, publicação, geração paga ou desempenho comprovado: esta entrega é local, com zero chamadas de IA registradas; trabalho local não foi precificado.
