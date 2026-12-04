# Catálogo Jev QA — publicação autorizada, pacote validado, envio pendente

## Autorização e limite

Victor autorizou explicitamente corrigir e publicar também `ia/backend-qa` para permitir GET `/nichos` autenticado e concluir a ativação da pesquisa. Não pedir novamente aprovação para esse mesmo ajuste. Produção e geração de imagens permanecem fora do escopo.

## Base identificada e preservação

- `/saude` do backend QA confirmou versão `46d6e600874a`, nove documentos incluindo genérico, mocks pagos ON, banco QA real, observador OFF e sem migrações pendentes.
- A árvore limpa `backend_v2g-qa-conversas-integrada` corresponde exatamente ao fingerprint das 178 fontes Python publicadas. Demais pastas não foram usadas como base do deploy.
- Candidata isolada: `C:/Users/victo/v2g-deploy/backend-jev-catalogo-qa`.
- Única diferença de runtime: `src/api/qa_leitura.py`, acrescentando a condição `request.url.path == "/nichos"` dentro do ramo GET. Middleware de token e conferência pura de onboarding preservados.
- Versão esperada: `943d86a0d3dd`.
- Código para retorno arquivado privadamente; manifesto contém hashes. É fonte, não cópia binária de dependências/imagem.

## Validação concluída

- **3.104 testes unitários passaram; 10 ignorados; 9 avisos de depreciação.** Rodada final 164,90 segundos. Ruff limpo, mypy limpo nas 178 fontes.
- Primeira rodada da cópia isolada falhou por fixtures auxiliares ausentes e contagem incorreta no teste novo. A segunda tentativa de testes auxiliares foi interrompida quando se identificou ausência do caminho `.venv` esperado pelo harness. Fixtures e referência local de dependências foram completadas; somente então foi feita a rodada final integral acima. Nenhuma mudança de produto para mascarar essas falhas.
- Build Linux backend aprovado. Oito provas ASGI sem rede, na imagem resultante: catálogo autenticado 200 com oito itens, sem token 401, métodos de escrita/subrotas/execução continuam 403. Fingerprint da imagem igual ao esperado.
- Pesquisador: **28 testes Windows passaram**, incluindo replay isolado de catálogo; cinco testes da entrada/replay também passaram no Linux sem rede. Build Linux aprovado.
- Replay proposto utiliza SQLite separado em `/data/provas`, sem consumir a fila operacional ou chamar Jev. Reintroduz um item real apenas no snapshot de ensaio, prova uma tarefa e zero duplicatas após replay/reabertura. Não é prova de evento real de cadastro de nicho no backend.

## Artefatos

Pasta `C:/Users/victo/v2g-deploy/webapp-criativos-qa/docs/qa/jev-instalacao-qa-19-11/`:

- `backend-catalogo-qa.tar.gz`: SHA-256 `bebbd7096d05fd1047b681f258aa2929644ecab49d86105b4ff5e68429f9a98b`.
- `backend-catalogo-qa-manifesto.json`: origem/fingerprint, lista de diferenças e hash do retorno privado.
- `backend-unit-tests.log`: rodada unitária integral final.
- `jev-pesquisa-qa-ativacao.tar.gz`: SHA-256 `4d5028692d00211714ada4036afcfcfb02463e825d1dba77df33e67ac0a540dc`.
- `REVISAO-ATIVACAO.md`: sequência autorizada e limites.

O helper de configuração privada foi preparado, mas não iniciado: não coletou nem salvou credenciais neste turno.

## Estado remoto e bloqueio restante

**Nenhuma publicação adicional foi feita neste turno.** Backend QA permanece na versão anterior; pesquisador continua instalado, passivo, `WORKER_ENABLED=false`, com o volume já comprovado no checkpoint anterior. Nenhuma consulta ao catálogo foi repetida sem mudança publicada.

O seletor nativo “Abrir” do Chrome não recebeu entradas pela ferramenta. Erros observados: `element ... is not available in cached app state for chrome.exe` e geometria do modal fora da janela alvo. Recuperação da janela/foco não resolveu. Não insistir no mesmo ciclo nem utilizar terminal remoto pela interface para contornar isso.

Foi enviado pedido operacional para Victor **fechar o seletor pelo Cancelar e maximizar o Chrome**, mantendo Easypanel em primeiro plano. Isso não exige login, credencial ou nova aprovação de publicação.

## Retomada: uma ação concreta

Após Victor concluir esse ajuste de janela, a Central deve reobservar o painel; conferir novamente o fingerprint QA para evitar mudança concorrente; enviar o pacote backend aprovado somente para `ia/backend-qa` usando `infra/Dockerfile`; acompanhar build/deploy; validar catálogo e negativas; atualizar somente `ia/jev-pesquisa-qa`, salvar privadamente as credenciais existentes e ativar o observador com a prova isolada. Registrar resultado real, atualizar planilha e parar. Se o bloqueio do seletor repetir, interromper a frente UI e pedir que Victor faça apenas o envio do pacote já validado, sem pedir novamente aprovação para publicar.

Sem migração, cobrança, envio de mensagens, alteração Meta/n8n, imagens pagas ou produção.

## Retomada após ajuste de janela informado por Victor

Victor informou que fechou o seletor e maximizou o Chrome. Leitura fresca de `/saude` manteve `46d6e600874a`, saudável, mocks pagos ligados e observador desligado. A ferramenta Windows ainda retornou o seletor antigo “Abrir”. Uma tentativa de recuperar o foco pela ação nativa Raise e preencher o nome falhou com `element 1667 is not available in cached app state for chrome.exe`.

Interrompida a frente UI conforme o limite anterior; não repetir o mesmo ciclo de fechar/maximizar. Nenhuma publicação, ativação, nova pesquisa ou mudança de configuração nesta retomada. Próximo gate operacional: Victor enviar manualmente `backend-catalogo-qa.tar.gz` em `ia/backend-qa → Fonte → Upload`, mantendo Dockerfile `infra/Dockerfile`, e avisar. A Central acompanha conclusão e verifica versão/catálogo, sem solicitar nova autorização de publicação. O segundo pacote do pesquisador permanece pronto para a sequência posterior; não tratar o envio do backend como ativação do Jev.
