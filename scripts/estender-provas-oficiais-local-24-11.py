from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11'
file=OUT/'scripts/conferir-percurso-comercial-oficial.mjs';s=file.read_text(encoding='utf-8')
split=s.index("test('comprador novo")
helpers=s[:split].replace("'./test-utils/percurso-oficial-fixture.mjs'","'./percurso-oficial-fixture.mjs'").replace("'./test-utils/comercial-v1-fixtures.mjs'","'./comercial-v1-fixtures.mjs'")
names='REF,email,qa,NEW,OP,OTHER,ACCOUNT,at,today,buyer,operator,form,read,fixture,prepare,signed,instrument,notify'
helpers+='\nexport {'+names+'};\n'
(OUT/'scripts/test-utils/percurso-oficial-completo.mjs').write_text(helpers,encoding='utf-8')
file.write_text("import assert from 'node:assert/strict';\nimport {test} from 'node:test';\nimport {"+names+"} from './test-utils/percurso-oficial-completo.mjs';\n"+s[split:],encoding='utf-8')
for name in ['app/contratar/cadastro/page.tsx','app/contratar/contrato/page.tsx']:
 p=OUT/name;p.write_text(p.read_text(encoding='utf-8').replace('Ambiente de teste QA','Preparação da contratação'),encoding='utf-8')
print('Helpers isolados e textos oficiais preparados.')
