"""Prepara uma cópia local da fonte oficial; nunca publica ou acessa credenciais."""
from pathlib import Path
import subprocess, json, hashlib, tarfile, io, re

ROOT=Path(__file__).resolve().parents[1]
QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11'
OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11'
DOC=ROOT/'docs/qa/percurso-oficial-integrado-24-11'
COMMIT='186a68bad5335af2d02e836e6c3bd3a3f0e1bcc0'
allowed_dirs=('app/','lib/','components/','public/')
allowed_files={'package.json','pnpm-lock.yaml','pnpm-workspace.yaml','proxy.ts','next.config.ts','next.config.mjs','tsconfig.json','postcss.config.mjs','vercel.json','next-env.d.ts'}
def git(*args):return subprocess.check_output(['git','--no-optional-locks','-c','core.autocrlf=false',*args],cwd=ROOT)
def sha(data):return hashlib.sha256(data).hexdigest()
names=git('ls-tree','-r','--name-only',COMMIT).decode().splitlines()
names=[n for n in names if n.startswith(allowed_dirs) or n in allowed_files]
assert names and all(not n.startswith(('.env','.git','.vercel')) for n in names)
OUT.mkdir(exist_ok=True);DOC.mkdir(parents=True,exist_ok=True)
files=[];diff=[]
archive=git('archive','--format=tar',COMMIT,*sorted(set(n.split('/')[0] for n in names)))
with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
    for member in tar.getmembers():
        name=member.name
        if not member.isfile() or name not in names:continue
        assert '..' not in Path(name).parts and not Path(name).is_absolute()
        data=tar.extractfile(member).read()
        dest=OUT/name
        if dest.exists():assert dest.read_bytes()==data,f'Fonte local alterada: {name}'
        else:dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
        files.append({'file':name,'sha256':sha(data),'size':len(data)})
        q=QA/name
        if q.is_file() and sha(q.read_bytes())!=sha(data):diff.append(name)
qa=json.loads((QA/'docs/qa/percurso-completo-comercial-24-11/manifesto-local.json').read_text())
new=[f['file'] for f in qa['files'] if f['file'] not in names]
manifest={'date':'2026-11-24','status':'review_mapping_not_installable','baseDeployment':'dpl_DUtYW5zqknhSHGh6M6ttmo1Wzy5t','baseCommit':COMMIT,'source':'Git object identified by Vercel metadata of the currently published Git deployment; no direct file-tree attestation available','candidate':str(OUT),'files':sorted(files,key=lambda x:x['file']),'qaDifferences':diff,'qaNewFiles':new,'published':False,'schemaApplied':False}
(DOC/'base-oficial.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
previous=ROOT/'docs/qa/comercial-oficial-publicacao-fechada-v1/fontes-publicadas.json'
old=json.loads(previous.read_text())['webapp']
prior_source=Path('C:/Users/victo/.codex/private-backups/v2g/2026-11-17-comercial-oficial-producao/source-webapp')
comparison=[]
for row in old:
    name=row['file'];p=OUT/name;oldfile=prior_source/name
    state='absent' if not p.exists() else 'same_bytes' if sha(p.read_bytes())==row['sha256'] else 'different'
    if state=='different' and oldfile.exists() and p.read_bytes().replace(b'\r\n',b'\n')==oldfile.read_bytes().replace(b'\r\n',b'\n'):state='same_content_line_endings'
    comparison.append({'file':name,'state':state,'priorSha256':row['sha256'],'currentSha256':sha(p.read_bytes()) if p.exists() else None})
scope=lambda name:name.startswith(('app/contratar/','app/api/comercial/','lib/contratacao/','app/(public)/preparar-acesso/')) or name in ['app/(protected)/pedidos/PedidosNominais.tsx','lib/auth-retomada-comercial.ts']
commercial=[r for r in comparison if scope(r['file']) and r['state'] in ('absent','different')]
result={'date':'2026-11-24','baseCommit':COMMIT,'previousPackageDeployment':'dpl_7QVw8auDs7pPiEhJ9BzbeUbV9hPH','currentDeployment':manifest['baseDeployment'],'counts':{state:sum(r['state']==state for r in comparison) for state in sorted(set(r['state'] for r in comparison))},'commercialDifferences':commercial,'all':comparison}
(DOC/'reconciliacao-fontes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
qadiff=[f['file'] for f in qa['files'] if not (QA/f['file']).exists() or sha((QA/f['file']).read_bytes())!=f['sha256']]
assert not qadiff,qadiff
(OUT/'LEIA-ANTES-DE-USAR.md').write_text('Base oficial de leitura e comparação. NÃO é o pacote integrado implementado, não publicar. Revisão em '+str(DOC/'REVISAO.md')+'\n',encoding='utf-8')
print(json.dumps({'snapshot':str(OUT),'sources':len(files),'qaSourcesVerified':len(qa['files']),'previousPackageComparison':result['counts'],'commercialAbsent':sum(r['state']=='absent' for r in commercial),'commercialDifferent':sum(r['state']=='different' for r in commercial),'packageState':manifest['status']},ensure_ascii=False))
