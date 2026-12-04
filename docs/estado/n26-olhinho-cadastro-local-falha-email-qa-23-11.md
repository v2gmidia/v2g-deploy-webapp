# Olhinho no cadastro; diagnóstico do e-mail — 23/11/2026

Pedido: adicionar mostrar/ocultar nos dois campos de senha. Implementação local na candidata `C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11`, sem publicar essa UI ainda.

Dois arquivos visuais alterados: `app/contratar/cadastro/FormularioCadastro.tsx` e `app/contratar/contratar.css`; demais 691 fontes do pacote QA inalteradas. Reutilizado `IconeVisibilidadeSenha`, controles independentes, type=button, aria-controls/aria-pressed e nomes Mostrar/Ocultar. Senhas ocultas inicialmente; botão não submete formulário, não altera valor ou regras de senha. Pending/disabled respeitados.

Compilação com tipos passou; detector visual sem achados. Prova no Chrome com componente React real e actions locais inertes: mostrar/ocultar por mouse, Enter e Space; independência dos campos; ambos ocultos ao terminar; sem submit ao alternar; desktop e 390px, alvos 44×44 e sem transbordamento. Dados de demonstração, nenhuma senha real. Prévia `http://127.0.0.1:3076/`, sem banco/Auth/envios/pagamentos. Evidência `docs/qa/olhinho-precontrato-23-11/manifesto.json` na candidata.

## Tentativa real de cadastro QA

Consulta somente leitura após Victor avisar Feito: usuário ainda ausente, email_confirmed=false, reserva do contexto `446be5da-5d3f-4dad-8343-7520c67cb517` em `awaiting_auth_response`, zero pedidos desse contexto. Não declarar e-mail enviado/confirmado ou cadastro criado.

Log Auth do projeto `zskpijnqgkqwxksqmzmf`, janela 22:10–22:40:35 UTC, retornou HTTP500 por `html/template ... {{.TokenHash}} appears in an ambiguous context within a URL`. A condição inserida anteriormente DENTRO do href causou a falha; responsabilidade da preparação anterior da Central. Nenhuma senha ou token foi consultado.

Corrigido somente o modelo Confirm sign up da QA: condição passou a envolver a âncora HTML completa, com href separado e completo em cada ramo. Pré-contrato usa `RedirectTo&token_hash`, fluxo geral mantém `RedirectTo?token_hash`. Layout/copy/assunto preservados. A persistência é conferida após recarregar; isso não equivale a render Go ou entrega efetiva. Nenhum e-mail extra foi disparado para testar.

Reserva original mantida. Não deletar/resetar `awaiting_auth_response`, não forjar confirmação/Auth e não tentar reenviar automaticamente. A próxima prova precisa de retomada legítima que preserve a deduplicação, ou de novo comprador controlado com seu contexto exclusivo.

Encerramento da exceção após a tentativa: Auth-email QA configurado false; reimplantação apenas da versão já publicada, sem incluir a UI local: `dpl_HewHRc6ZwqnpaMTMAj9R2UwD5jqk`, READY e alias QA conferidos. Oito controles conferidos false ao encerrar (Auth do teste mais os sete comerciais/financeiros/outros envios). Sem produção, anúncio, cobrança, migração, Git de escrita ou liberação de anunciante.

Próximo: revisar/publicar separadamente o ajuste visual QA e preparar uma única nova prova legítima de cadastro/entrega, com senha e confirmação privadas do titular. Comercial e prova de novo comprador seguem pendentes.
