from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11';QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11'
read=lambda p:p.read_text(encoding='utf-8')
def save(n,s):p=OUT/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def conv(s):
 for a,b in [('contrato-calendario-qa','contrato-calendario-oficial'),('precontrato-qa','precontrato-oficial'),('recepcao-comercial-qa','recepcao-comercial-oficial')]:s=s.replace(a,b)
 s=re.sub(r'\b\w*Qa\w*\b',lambda m:m[0].replace('Qa','Oficial'),s)
 return s.replace('_qa','_v1').replace('CONTRACT_CALENDAR_QA_','CONTRACT_CALENDAR_V1_').replace('PRECONTRACT_QA_','PRECONTRACT_V1_').replace('AUTH_EMAIL_QA_','AUTH_EMAIL_V1_').replace('https://v2g-webapp-qa.vercel.app','https://app.v2gmidia.com.br')
s=read(QA/'scripts/test-utils/recorrencia-nominal-fixture.mjs')
s=s.replace("import {qa,REF,UNIT,USER,email,input}","import {qa,REF,UNIT,USER,email,input}")
s=s.replace('const defaultEnv={...qa,',"import {officialBase,officialEnv} from './comercial-oficial-fixture.mjs';\nconst defaultEnv={...officialEnv(),")
s=s.replace('setupRecorrencia','setupPercursoOficial')
a=s.index(' const db=new PGlite();');b=s.index(" await db.query('insert into profiles",a)
s=s[:a]+" const db=await officialBase();\n await db.exec(read('docs/qa/comercial-oficial-implementacao-v1/webapp-candidato.sql'));\n"+s[b:]
s=s.replace("[resolve('lib/contratacao/asaas-sandbox.ts')]:{asaasSandbox:asaas}","[resolve('lib/contratacao/asaas-producao.ts')]:{asaasProducao:asaas}")
s=s.replace("host:'v2g-webapp-qa.vercel.app',origin:'https://v2g-webapp-qa.vercel.app'","host:'app.v2gmidia.com.br',origin:'https://app.v2gmidia.com.br'")
save('scripts/test-utils/percurso-oficial-fixture.mjs',s)

s=conv(read(QA/'scripts/conferir-percurso-comercial-qa.mjs'))
s=s.replace("import {setupRecorrencia} from './test-utils/recorrencia-nominal-fixture.mjs';","import {setupPercursoOficial} from './test-utils/percurso-oficial-fixture.mjs';")
s=s.replace("const s=await setupRecorrencia('agency',1)","const s=await setupPercursoOficial('agency',1)")
s=s.replace("V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED:'false',V2G_PAYMENT_EMAIL_ENABLED:'false'","V2G_COMMERCIAL_EMAIL_DISPATCH_V1_ENABLED:'false',V2G_PAYMENT_EMAIL_ENABLED:'false',V2G_PRODUCTION_PAYMENT_EMAIL_ENABLED:'false'")
a=s.index(" await s.db.exec('reset role');");b=s.index(' s.setSignup(',a)
s=s[:a]+''' await s.db.exec('reset role');
 await s.db.exec(read('docs/qa/percurso-oficial-integrado-v1/schema-contrato-oficial.sql'));
 await s.db.exec(`create or replace function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  alter table businesses add column if not exists onboarding jsonb,add column if not exists site_url text,add column if not exists created_at timestamptz default now();
  alter table ad_accounts add column if not exists is_active boolean default false;
  grant select on manager_accounts,manager_tasks,ad_accounts to service_role;`);
 const baseline=JSON.parse(read('docs/qa/percurso-oficial-integrado-v1/auth-baseline-local.json'));
 await s.db.exec(baseline.find(f=>f.proname==='claim_businesses').definition);
 await s.db.exec(read('docs/qa/percurso-oficial-integrado-v1/schema-precontrato-oficial.sql'));
 await s.db.query('insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values($1,$2,now(),$3)',[OP,'operador@example.invalid',{papel:'operador'}]);
 await s.db.exec('set role service_role');
'''+s[b:]
s=s.replace("},'sandbox');","},'production');")
s=s.replace("s.env.V2G_PAYMENT_EMAIL_ENABLED='true';","s.env.V2G_PRODUCTION_PAYMENT_EMAIL_ENABLED='true';")
s=s.replace("s.env.V2G_PAYMENT_EMAIL_ENABLED='false';","s.env.V2G_PRODUCTION_PAYMENT_EMAIL_ENABLED='false';")
save('scripts/conferir-percurso-comercial-oficial.mjs',s)
print('Fixture oficial isolada e percurso completo preparados; somente provedores fictícios.')
