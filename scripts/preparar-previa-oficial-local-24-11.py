from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11';QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11'
s=(QA/'scripts/conferir-percurso-comercial-telas-qa.mjs').read_text(encoding='utf-8')
for a,b in [('contrato-calendario-qa','contrato-calendario-oficial'),('recepcao-comercial-qa','recepcao-comercial-oficial')]:s=s.replace(a,b)
s=re.sub(r'\b\w*Qa\w*\b',lambda m:m[0].replace('Qa','Oficial'),s)
s=s.replace("import {qa,REF} from './test-utils/comercial-v1-fixtures.mjs';","import {REF} from './test-utils/comercial-v1-fixtures.mjs';\nimport {officialEnv} from './test-utils/comercial-oficial-fixture.mjs';")
s=s.replace('env:{...qa,','env:{...officialEnv(),').replace("host:'v2g-webapp-qa.vercel.app'","host:'app.v2gmidia.com.br','x-forwarded-proto':'https'")
s=s.replace("copyFileSync('public/modelos-html/archivo.woff2',",f"copyFileSync('{QA.as_posix()}/public/modelos-html/archivo.woff2',")
s=s.replace('Prévia local QA','Prévia local oficial').replace('prévia local QA','prévia local oficial')
(OUT/'scripts/conferir-percurso-comercial-telas-oficial.mjs').write_text(s,encoding='utf-8')
print('Prévia oficial: componentes reais, dados fictícios, sem backend ou formulários ativos.')
