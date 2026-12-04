from pathlib import Path
import json, hashlib, base64

pacote=Path(__file__).parent
candidata=Path('C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11')
selado=json.loads((pacote/'MANIFESTO.json').read_text(encoding='utf-8-sig'))
base=json.loads(Path('C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11/docs/qa/percurso-completo-comercial-24-11/manifesto-publicacao.json').read_text(encoding='utf-8-sig'))
core=[f for f in selado['files'] if not f['path'].startswith(('scripts/','app/exemplo-rotina-resumo/','app/_rotina-resumo/'))]
assert len(core)==7
alteradas={f['path'] for f in core}
files=[{'file':f['file'],'sha':f['sha'],'size':f['size']} for f in base['files'] if f['file'] not in alteradas]
uploads=[]
for f in core:
 d=(candidata/f['path']).read_bytes()
 assert hashlib.sha256(d).hexdigest()==f['sha256'],f['path']
 sha=hashlib.sha1(d).hexdigest()
 files.append({'file':f['path'],'sha':sha,'size':len(d)})
 uploads.append({'path':f['path'],'sha':sha,'size':len(d),'base64':base64.b64encode(d).decode('ascii')})
for f in files:
 assert not Path(f['file']).name.startswith('.env')
 if f['file'] not in alteradas:
  assert hashlib.sha1((candidata/f['file']).read_bytes()).hexdigest()==f['sha'],f['file']
assert len(files)==700
request={'teamId':'team_sEnWVgpk9PlXLZwMQmd4sv3O','requestBody':{'name':'v2g-webapp-qa','project':selado['project'],'target':'production','files':files,'meta':{'v2g_scope':'qa-only-rotina-resumo-2026-11-25','base_deployment':selado['baselineDeployment'],'charges':'off','sends':'off'}}}
(pacote/'publicacao-request.json').write_text(json.dumps(request,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'files':len(files),'uploads':uploads,'requestPath':str(pacote/'publicacao-request.json')}))
