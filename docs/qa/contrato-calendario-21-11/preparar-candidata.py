from pathlib import Path
import json, hashlib, shutil
base=Path('C:/Users/victo/v2g-deploy/webapp-operacao-comercial-qa-20-11')
dest=Path('C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11')
manifest=json.loads((base/'docs/qa/operacao-comercial-20-11/manifesto-publicacao.json').read_text(encoding='utf-8-sig'))
files=manifest['files']
for item in files:
    p=base/item['file']
    assert hashlib.sha1(p.read_bytes()).hexdigest()==item['sha'], item['file']
assert not dest.exists() or all(p.name=='node_modules' for p in dest.iterdir()), 'Candidata existente: preservar e revisar antes de reutilizar'
dest.mkdir(exist_ok=True)
for item in files:
    name=item['file']
    assert not any(x in Path(name).parts for x in ('.git','.next','node_modules','.vercel'))
    assert not Path(name).name.startswith('.env')
    target=dest/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(base/name,target)
for folder in ('scripts','docs','supabase'):
    shutil.copytree(base/folder,dest/folder,dirs_exist_ok=True,ignore=shutil.ignore_patterns('*.zip','*.log','*.png','*.jpg','*.pdf','.env*'))
out=dest/'docs/qa/contrato-calendario-integrado-21-11';out.mkdir(parents=True,exist_ok=True)
(out/'base-verificada.json').write_text(json.dumps({'base':str(base),'files':files,'verified':len(files)},indent=2),encoding='utf-8')
print(f'Candidata isolada criada; {len(files)} fontes publicadas conferidas; sem segredos ou artefatos de build.')
