from pathlib import Path
import json,hashlib,re,subprocess,shutil
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11';QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11'
DOC=OUT/'docs/qa/percurso-oficial-integrado-v1'
read=lambda p:p.read_text(encoding='utf-8')
def save(n,s):p=OUT/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def conv(s):
 for a,b in [('contrato-calendario-qa','contrato-calendario-oficial'),('precontrato-qa','precontrato-oficial'),('recepcao-comercial-qa','recepcao-comercial-oficial')]:s=s.replace(a,b)
 s=re.sub(r'\b\w*Qa\w*\b',lambda m:m[0].replace('Qa','Oficial'),s)
 return s.replace('_qa','_v1').replace('v2g.precontrato.qa.v1','v2g.precontrato.oficial.v1')

name='app/(protected)/gestor/page.tsx'
s=subprocess.check_output(['git','--no-optional-locks','-c','core.autocrlf=false','show','186a68bad5335af2d02e836e6c3bd3a3f0e1bcc0:'+name],cwd=ROOT).decode()
s=s.replace('import { intervaloDoInicio } from "@/lib/inicio/periodo";','import { intervaloDoInicio } from "@/lib/inicio/periodo";\nimport {RecepcaoComercialOficial} from "./RecepcaoComercialOficial";')
s=s.replace('conta?: string };','conta?: string; entrada?:string };')
s=s.replace('const { data: { user } } = await supabase.auth.getUser();\n  if (user?.app_metadata?.papel !== "operador") notFound();','const { data: { user },error:erroIdentidade } = await supabase.auth.getUser();\n  if (erroIdentidade||!user?.email_confirmed_at||user.app_metadata?.papel !== "operador") notFound();')
anchor='      {negocioDaLeitura && <Suspense'
assert anchor in s
s=s.replace(anchor,'      <Suspense fallback={<p role="status">Conferindo implantação comercial...</p>}>\n        <RecepcaoComercialOficial operator={user} page={parametros.entrada}/>\n      </Suspense>\n'+anchor,1);save(name,s)
for name in ['app/(public)/redefinir/Form.tsx','app/contratar/ComercialFormulario.tsx']:
 save(name,conv(read(QA/name)))
name='lib/contratacao/checkout-contexto-v1-servidor.ts';save(name,read(OUT/name).replace('provedorContexto("read")','provedorContexto("processing")'))

# Scripts TS copiados apenas para exploração pertencem a outras revisões e não
# devem entrar no typecheck desta candidata. Nenhum script de outro checkout é alterado.
for p in (OUT/'scripts').rglob('*.ts'):
 assert p.resolve().is_relative_to(OUT.resolve());p.unlink()

functions=json.loads((DOC/'auth-baseline-local.json').read_text())
auth=next(f for f in functions if f['proname']=='handle_new_user');claim=next(f for f in functions if f['proname']=='claim_businesses')
old="if new.email is not null and (new.raw_user_meta_data ->> 'access_flow') is distinct from 'historical_contract' and (new.raw_user_meta_data ->> 'access_flow') is distinct from 'nominal_coverage' then"
new=old[:-5]+" and not exists(select 1 from public.commercial_precontract_registrations_v1 r where r.recipient_email=lower(btrim(new.email))) then"
assert auth['prosrc'].count(old)==1
patched=auth['prosrc'].replace(old,new);auth_hash=hashlib.md5(patched.encode()).hexdigest()
old_claim='if current_user_email is null then';new_claim="if current_user_email is null or exists(select 1 from public.commercial_precontract_registrations_v1 r where r.recipient_email=lower(btrim(current_user_email))) then"
assert claim['prosrc'].count(old_claim)==1
claim_hash=hashlib.md5(claim['prosrc'].replace(old_claim,new_claim).encode()).hexdigest()
s=conv(read(QA/'docs/qa/cadastro-precontrato-23-11/schema-candidato.sql'))
s=s.replace('9cd44dfd3fc2d20b02f9a75649dde656',auth['body_md5']).replace('dedd124c3470ad3e4f323fda8d0df128',auth_hash).replace('d8bf451ee53478696d9673b7ec1f9c13',claim_hash)
s=s.replace('-- CANDIDATO LOCAL, apenas QA; não aplicar sem revisão e backup/restauração.','-- CANDIDATO OFICIAL LOCAL. Não aplicar sem revisão e backup/restauração autorizados.').replace('leitura da QA','leitura oficial de referência')
save('docs/qa/percurso-oficial-integrado-v1/schema-precontrato-oficial.sql',s)
s=conv(read(QA/'docs/qa/contrato-calendario-integrado-21-11/schema-candidato.sql')).replace('-- Somente no projeto isolado v2g-webapp-qa, após revisão e backup aprovado.','-- Preparado para a versão oficial; apenas ensaio local nesta etapa.')
save('docs/qa/percurso-oficial-integrado-v1/schema-contrato-oficial.sql',s)
retorno='''-- Retorno conservador: preserva registros e guardas de negação do cadastro.
-- Somente ensaio LOCAL; não executado em produção.
begin;
revoke execute on function public.registrar_contrato_calendario_v1(uuid,uuid,jsonb,text),public.reservar_contrato_checkout_v1(uuid,uuid,inet),public.reservar_cadastro_precontrato_v1(uuid,text),public.concluir_cadastro_precontrato_v1(uuid,text),public.preparar_pedido_precontrato_v1(uuid,uuid,text) from service_role;
revoke insert on public.commercial_contract_enrollments_v1,public.commercial_contract_versions_v1,public.commercial_contract_reservations_v1,public.commercial_precontract_registrations_v1 from service_role;
revoke update on public.commercial_precontract_registrations_v1 from service_role;
commit;
'''
save('docs/qa/percurso-oficial-integrado-v1/retorno-conservador.sql',retorno)
(DOC/'auth-esperado.json').write_text(json.dumps({'before':{f['proname']:f['body_md5'] for f in functions},'after':{'handle_new_user':auth_hash,'claim_businesses':claim_hash}},indent=2),encoding='utf-8')
print(json.dumps({'sqlPrepared':2,'authBefore':auth['body_md5'],'authAfter':auth_hash,'claimAfter':claim_hash,'remoteApplied':False}))
