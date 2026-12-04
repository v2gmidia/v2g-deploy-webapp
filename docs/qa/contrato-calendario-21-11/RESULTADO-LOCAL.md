# Resultado local da preparação

21/11/2026. Protótipo puro de preparação de contrato/calendário: **46 testes passaram**, zero falhas; TypeScript estrito sem emissão aprovado. O ensaio usa Node v24.14.0 e dados sintéticos locais; não usa Supabase, Asaas, Auth, e-mail ou assinaturas reais.

Verificados: assinatura antes de pagamento sem criar cobrança; modelo de revisão não liberado; signatários incompletos/poderes ausentes; agência, pedido, contexto, snapshot e unidades incompatíveis; alteração dos termos; datas inválidas, início vencido, virada UTC/São Paulo, fim de ano e seis ciclos; pendência explícita de dias 29–31; bloqueio de intenções financeiras existentes; falta de mutação dos dados recebidos. Mesmo o caso coerente mantém `canCharge=false` e `canSend=false`.

Comandos executados:

```text
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test docs/qa/contrato-calendario-21-11/proposta-qa.test.mjs
node C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11/node_modules/typescript/bin/tsc --noEmit --strict --target ES2022 --module NodeNext --types node --typeRoots C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11/node_modules/@types docs/qa/contrato-calendario-21-11/proposta-qa.ts
```

Seis fontes relevantes da candidata publicada foram conferidas por SHA-1 contra o manifesto da publicação de 20/11 e continuam iguais; registro em `base-conferida.json`. Nenhum arquivo de produto foi alterado. Não se trata de prova remota integral do deployment nem teste de integração do protótipo com rotas/banco. Não há migration, build de aplicação novo, publicação, cobrança ou envio financeiro por esta preparação.
