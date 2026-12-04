"""Composição local explícita: nenhuma publicação, migração remota ou credencial."""
from pathlib import Path
import shutil,re,json,hashlib,difflib
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11'
QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11';OFF=ROOT.parent/'webapp-comercial-qa'
DOC=OUT/'docs/qa/percurso-oficial-integrado-v1'
assert not (DOC/'portabilidade.json').exists(),'Preservar candidata já composta.'
assert not json.loads((DOC/'reconciliacao.json').read_text())['conflicts']

# Apenas recursos de teste conhecidos; nenhuma .env, cache, credencial ou backup de linhas.
for src in [QA/'scripts',OFF/'scripts']:
    for p in src.rglob('*'):
        if not p.is_file() or p.suffix not in ('.mjs','.ts','.py'):continue
        dest=OUT/'scripts'/p.relative_to(src)
        if not dest.exists():dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest)
for src in [QA/'supabase/migrations',OFF/'supabase/migrations']:
    for p in src.glob('*.sql'):
        dest=OUT/'supabase/migrations'/p.name
        if not dest.exists():dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest)
for source in [QA,OFF]:
    for folder in ['comercial-v1','comercial-financeiro-v1','cobertura-nominal-v1','recorrencia-nominal-v1','comercial-oficial-implementacao-v1','agencia-anunciante-piligrin','contrato-calendario-integrado-21-11','cadastro-precontrato-23-11','checkout-entrega-contexto-v1']:
        base=source/'docs/qa'/folder
        for p in base.rglob('*.sql'):
            dest=OUT/'docs/qa'/folder/p.relative_to(base)
            if not dest.exists():dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest)

modules=['lib/contratacao/contrato-calendario-qa.ts','lib/contratacao/contrato-calendario-qa-servidor.ts',
 'lib/contratacao/precontrato-qa.ts','lib/contratacao/precontrato-qa-servidor.ts',
 'lib/gestor/recepcao-comercial-qa.ts','lib/auth-retomada-comercial-qa.ts',
 'app/(protected)/gestor/RecepcaoComercialQa.tsx']
rename={w:w.replace('Qa','Oficial') for name in modules for w in re.findall(r'\b\w*Qa\w*\b',(QA/name).read_text(encoding='utf-8'))}
paths={name:name.replace('-qa','-oficial').replace('RecepcaoComercialQa','RecepcaoComercialOficial') for name in modules}
def convert(text):
    text=text.replace('\r\n','\n')
    for old,new in [('contrato-calendario-qa','contrato-calendario-oficial'),('precontrato-qa','precontrato-oficial'),('recepcao-comercial-qa','recepcao-comercial-oficial'),('auth-retomada-comercial-qa','auth-retomada-comercial-oficial')]:text=text.replace(old,new)
    for old,new in rename.items():text=re.sub(r'\b'+old+r'\b',new,text)
    text=re.sub(r'\b\w*Qa\w*\b',lambda m:m[0] if 'NotaQa' in m[0] else m[0].replace('Qa','Oficial'),text)
    text=text.replace('_qa','_v1').replace('v2g.precontrato.qa.v1','v2g.precontrato.oficial.v1')
    text=text.replace('V2G_COMMERCIAL_CONTRACT_CALENDAR_QA_ENABLED','V2G_COMMERCIAL_CONTRACT_CALENDAR_V1_ENABLED')
    text=text.replace('V2G_COMMERCIAL_PRECONTRACT_QA_ENABLED','V2G_COMMERCIAL_PRECONTRACT_V1_ENABLED')
    text=text.replace('V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_QA_','V2G_COMMERCIAL_PRECONTRACT_AUTH_EMAIL_V1_')
    text=text.replace('https://v2g-webapp-qa.vercel.app','https://app.v2gmidia.com.br')
    return text
changed=[]
def write(name,text,source):
    dest=OUT/name;before=dest.read_bytes() if dest.exists() else None;data=text.encode()
    if before==data:return
    dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
    changed.append({'file':name,'source':source,'beforeSha256':hashlib.sha256(before).hexdigest() if before is not None else None,'sha256':hashlib.sha256(data).hexdigest()})
for name in modules:write(paths[name],convert((QA/name).read_text(encoding='utf-8')),'QA module adapted to official namespace')
files=['app/contratar/cadastro/actions.ts','app/contratar/cadastro/page.tsx','app/contratar/cadastro/FormularioCadastro.tsx','app/contratar/contrato/page.tsx',
 'app/(protected)/pedidos/contrato-calendario/actions.ts','app/(protected)/pedidos/contrato-calendario/page.tsx','app/(protected)/pedidos/contrato-calendario/FormContrato.tsx','app/(protected)/pedidos/contrato-calendario/contrato.module.css',
 'app/contratar/finalizar/page.tsx','app/contratar/finalizar/actions.ts','app/contratar/ComercialEntrada.tsx',
 'app/(protected)/pedidos/PedidosNominais.tsx','app/(protected)/pedidos/page.tsx','app/(protected)/pedidos/actions.ts',
 'app/(public)/acesso-pendente/page.tsx','app/(public)/recuperar/actions.ts','app/(public)/redefinir/actions.ts','app/(public)/redefinir/page.tsx','app/(public)/redefinir/concluido/page.tsx',
 'app/auth/confirmar/route.ts','lib/auth-retomada-comercial.ts','components/ui/IconeVisibilidadeSenha.tsx']
for name in files:write(name,convert((QA/name).read_text(encoding='utf-8')),'QA consumer adapted; official financial guards reviewed separately')

# Checkout com a prova documental mais nova preservando provedor/readiness oficial.
name='lib/contratacao/checkout-contexto-v1-servidor.ts';s=convert((QA/name).read_text())
s=s.replace('import {asaasSandbox} from "./asaas-sandbox";','import {provedorContexto} from "./provedor-contexto-v1";\nimport {schemaComercialOficialPronto} from "./schema-comercial-oficial-v1";')
s=s.replace('const client=await createClient(),auth=await client.auth.getUser();','if(!await schemaComercialOficialPronto(createAdminClient()))return null;\n    const client=await createClient(),auth=await client.auth.getUser();')
s=s.replace('const admin=createAdminClient(),order=loaded.order;','const admin=createAdminClient(),order=loaded.order;\n  if(!await schemaComercialOficialPronto(admin))return {state:"disabled" as const};\n  const transport=provedorContexto("purchase");')
s=s.replace('transport:asaasSandbox','transport').replace('date,asaasSandbox','date,transport').replace('id,asaasSandbox','id,transport')
s=s.replace('try {\n    const payment=await asaasSandbox(', 'try {\n    const transport=provedorContexto("read");\n    const payment=await transport(').replace('const qr=await asaasSandbox(', 'const qr=await transport(')
write(name,s,'QA flow with official provider and readiness retained')

# Algoritmo puro da etapa contratual, mantendo as funções oficiais de ambiente.
name='lib/contratacao/checkout-contexto-v1.ts';s=convert((QA/name).read_text())
old=(OUT/name).read_text()
imports='\n'.join(line for line in old.splitlines() if 'ambiente-comercial-oficial-v1' in line)
if imports and imports not in s:s=imports+'\n'+s
for function in ['checkoutContextoAtivo','consultaCheckoutContextoAtiva']:
    a=old.find('export function '+function);b=old.find('\n}',a)+2
    qa_a=s.find('export function '+function);qa_b=s.find('\n}',qa_a)+2
    assert a>=0,function
    if qa_a<0:s+='\n'+old[a:b]+'\n'
    else:s=s[:qa_a]+old[a:b]+s[qa_b:]
write(name,s,'New contract core, official environment functions preserved')

# Formulário deve continuar distinguindo o provedor oficial do sandbox.
name='app/contratar/pagamento/PagamentoFormulario.tsx';s=convert((QA/name).read_text());old=(OUT/name).read_text()
# Revisado depois: sandbox é propriedade passada pelo servidor, não leitura de segredos no client.
write(name,s,'Preserve contract order in 3DS return; no server credentials in client')

(DOC/'portabilidade.json').write_text(json.dumps({'files':changed,'renamedSymbols':rename,'published':False,'schemaApplied':False},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'adaptedFiles':len(changed),'symbolRenames':len(rename)},ensure_ascii=False))
