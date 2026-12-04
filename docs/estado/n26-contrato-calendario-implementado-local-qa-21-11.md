# Contrato e calendário implementados localmente para a QA — 21/11/2026

## Estado e autorização

Victor autorizou implementar e testar os ajustes de contrato/calendário somente para a QA, preservando dados, sem migração, cobrança, envios ou produção. A implementação está em candidata isolada: `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`.

**Bloco entregue para revisão local. Não instalado/publicado na QA remota.** A base publicada de operação comercial foi conferida por hash antes de copiar as fontes. Outras pastas, sessões e fontes publicadas foram preservadas. Nenhum Git, painel, banco remoto, workflow ou credencial foi alterado.

## Avanço verificável

- Contrato externo conferido antes do pagamento, no caminho assistido B2B2B escolhido explicitamente por operador. Condições novas não são impostas ao cliente direto nem ao self-service não matriculado. Minuta em revisão e assinatura incompleta bloqueiam a reserva.
- Calendário persistido nos termos do pedido: início = primeiro vencimento e aniversário mensal seguinte. Dias 1–28 neste recorte. Sem antecipação automática, mudança silenciosa para hoje ou reescrita de pedidos já iniciados.
- Titular confirmado consulta unidades, valor, calendário e situação sem exigir pagamento ou negócio já liberado. Outro comprador não lê; referências internas da prova não são devolvidas nessa página.
- Versões e reserva documental imutáveis, vínculo exato de perfil/contexto/unidades/snapshot/valor/modelo/PDF. PDF/documento assinado não são reutilizados para novo acordo. Mudança antes da reserva exige outra prova; intenção existente segue para conciliação.
- Adição SQL preparada em `docs/qa/contrato-calendario-integrado-21-11/schema-candidato.sql`, fora de migrations automáticas. Retorno estrutural recusa apagar histórico usado. Nenhuma aplicação remota.
- Termos incluem seis ciclos mínimos por unidade, saída limitada aprovada e resumo mensal escrito à agência. Sem automação de multa, envio, assinatura jurídica, NFS-e ou mudança tributária.

## Evidências

Resultado final: **63/63 testes dirigidos aprovados, TypeScript e compilação Next.js aprovados**, em candidata isolada sem credenciais externas. O manifesto final reconferiu as 679 fontes da base publicada, que permaneceram intactas. Delta de 19 arquivos de código/testes/scripts, além do pacote documental e SQL de revisão.

Na candidata:

- `lib/contratacao/contrato-calendario-qa.ts:38`: validação dos termos, poderes, assinaturas, versão e calendário; resultado documental sempre conserva `canCharge=false` e `canSend=false`.
- `lib/contratacao/contrato-calendario-qa-servidor.ts:28` e `:47`: sessão, consulta do titular, registro do operador e releitura canônica.
- `lib/contratacao/checkout-contexto-v1-servidor.ts:68` e `:88`: vencimento contratado, ausência de antecipação e reserva atômica antes de efeitos financeiros.
- `app/(protected)/pedidos/contrato-calendario/` e `app/contratar/contrato/`: interfaces integradas, herdando identidade visual existente.
- `docs/qa/contrato-calendario-integrado-21-11/tests.log`, `types.log`, `build.log`, respectivos estados e `manifesto.json`: resultados reproduzíveis e hashes finais. Ensaios exclusivamente locais, com PostgreSQL descartável, transportes substituídos e rede bloqueada. Não são compra/assinatura ou envio reais.
- Prévia dos componentes reais com dados fictícios inspecionada em 1024 e 390 px, sem transbordamento horizontal. Formulários da prévia não gravam; não é prova de autenticação.

## Limites e próxima ação

**Próxima ação:** Victor revisar `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/contrato-calendario-integrado-21-11/REVISAO.md` e o delta. Aplicação/publicação da QA requer bloco nominal posterior com backup/restauração, mantendo cobranças/envios desligados. Não implica autorização de ativação financeira ou produção.

Continuam pendentes as fontes reais da liberação do instrumento e do PDF assinado por ambas as partes, a revisão jurídica no radar de Victor e a resposta fiscal humana da Contabilizei. Este código registra conferência de documento externo; não produz parecer ou assinatura eletrônica, não cria contas da Nota e não gera primeira cobrança válida.
