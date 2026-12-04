from pathlib import Path
import hashlib
import json
import zipfile

pacote = Path(__file__).parent
candidata = Path('C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11')
base = Path('C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/percurso-completo-comercial-24-11/manifesto-publicacao.json')
originais = {f['file']: f['sha'] for f in json.loads(base.read_text(encoding='utf-8-sig'))['files']}
# Next dev regenera este apontamento de tipos para .next/dev. Restaurar somente
# o arquivo gerado na candidata própria, a partir de uma cópia com hash conferido.
nome_gerado = 'next-env.d.ts'
if hashlib.sha1((candidata / nome_gerado).read_bytes()).hexdigest() != originais[nome_gerado]:
 raiz_base = base.parents[3]
 possibilidades = [base.parent / 'build-isolado' / nome_gerado, raiz_base / nome_gerado]
 original = next((p for p in possibilidades if p.is_file() and hashlib.sha1(p.read_bytes()).hexdigest() == originais[nome_gerado]), None)
 if original is None:
  raise RuntimeError('Fonte original do arquivo gerado nao encontrada')
 (candidata / nome_gerado).write_bytes(original.read_bytes())
arquivos = [
 'app/(protected)/gestor/page.tsx',
 'components/gestor/leitura/LeituraDaConta.tsx',
 'components/gestor/leitura/RotinaDoGestor.tsx',
 'components/gestor/leitura/ResumoMensal.tsx',
 'components/gestor/leitura/RotinaResumo.module.css',
 'lib/gestor/rotina-resumo-qa.ts',
 'lib/gestor/resumo-mensal.ts',
 'app/exemplo-rotina-resumo/page.tsx',
 'app/_rotina-resumo/Previa.tsx',
 'scripts/conferir-rotina-resumo.mjs',
 'scripts/conferir-previa-rotina-fechada.mjs',
 'scripts/abrir-previa-rotina-local.mjs',
 'scripts/test-utils/ts-isolado.mjs',
]
alteracoes = []
for nome in arquivos:
 dados = (candidata / nome).read_bytes()
 alteracoes.append({'path': nome, 'baseSha1': originais.get(nome), 'sha256': hashlib.sha256(dados).hexdigest(), 'bytes': len(dados)})
nao_esperadas = [nome for nome, sha in originais.items() if nome not in arquivos and hashlib.sha1((candidata / nome).read_bytes()).hexdigest() != sha]
if nao_esperadas:
 raise RuntimeError('Alteracoes fora do pacote: ' + str(nao_esperadas))
manifesto = {'date': '2026-11-25', 'environment': 'local candidate for QA review only',
 'baselineDeployment': 'dpl_5uueD43HupvVzvjkCgT8hTXorC64', 'baselineFiles': len(originais),
 'project': 'prj_1IAiggJ2vbiT2h4kmbTW3UZIAStn', 'published': False, 'migrations': [],
 'chargesEnabled': False, 'sendsEnabled': False, 'productionModified': False,
 'testsPassed': 16, 'typecheck': 'passed', 'build': 'passed: next build --webpack; standard turbopack rejected external node_modules junction',
 'browserProof': {'fixtureOnly': True, 'desktop': True, 'mobileWidth': 390, 'horizontalOverflow': False, 'copySucceeded': True, 'editInvalidatesConfirmation': True},
 'runtimeProof': {'preview404InProductionBuild': True, 'unauthenticatedManagerRedirect': True},
 'realOperatorQaProof': False, 'realAgencyDeliveryProof': False,
 'persistence': 'temporary browser state only; no saved report', 'files': alteracoes}
(pacote / 'MANIFESTO.json').write_text(json.dumps(manifesto, ensure_ascii=False, indent=2), encoding='utf-8')
zip_path = pacote / 'rotina-resumo-gestor-qa-revisao.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
 for nome in arquivos:
  z.write(candidata / nome, 'codigo/' + nome)
 for nome in ['PACOTE-PARA-REVISAO.md', 'ROTINA-OPERACIONAL.md', 'MANIFESTO.json', 'base-verificada.json']:
  z.write(pacote / nome, nome)
with zipfile.ZipFile(zip_path) as z:
 assert z.testzip() is None
 assert len(z.namelist()) == len(arquivos) + 4
print(json.dumps({'sealedFiles': len(arquivos), 'unchangedBaseFiles': len(originais)-2, 'zipEntries': len(arquivos)+4, 'zip': str(zip_path)}))
