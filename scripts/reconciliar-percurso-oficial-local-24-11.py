from pathlib import Path
import subprocess,hashlib,json,tempfile,shutil

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11'
DOC=OUT/'docs/qa/percurso-oficial-integrado-v1'
OLD=Path('C:/Users/victo/.codex/private-backups/v2g/2026-11-17-comercial-oficial-producao/source-webapp')
base=json.loads((ROOT/'docs/qa/percurso-oficial-integrado-24-11/base-oficial.json').read_text())
prior=json.loads((ROOT/'docs/qa/comercial-oficial-publicacao-fechada-v1/fontes-publicadas.json').read_text())['webapp']
delta=json.loads((ROOT/'docs/qa/comercial-oficial-publicacao-fechada-v1/deltas-publicados.json').read_text())['webapp']
sha=lambda b:hashlib.sha256(b).hexdigest()
norm=lambda b:b.replace(b'\r\n',b'\n')
def git(*args):return subprocess.run(['git','--no-optional-locks','-c','core.autocrlf=false',*args],cwd=ROOT,capture_output=True)
assert OUT.resolve().parent==ROOT.parent.resolve()
assert not (DOC/'reconciliacao.json').exists(),'Reconciliacao ja realizada; preservar candidata.'
for row in base['files']:assert sha((OUT/row['file']).read_bytes())==row['sha256'],row['file']
for row in prior:assert sha((OLD/row['file']).read_bytes())==row['sha256'],row['file']
DOC.mkdir(parents=True,exist_ok=True)
result=[];prepared={};conflicts=[]
for name in delta['changedFiles']:
    upstream=OUT/name;theirs=norm((OLD/name).read_bytes());ours=norm(upstream.read_bytes()) if upstream.exists() else b''
    ancestor=git('show',f"{delta['baseCommit']}:{name}")
    common=norm(ancestor.stdout) if ancestor.returncode==0 else b''
    if ours==theirs:merged=ours;kind='already_present'
    elif not upstream.exists():merged=theirs;kind='restored_addition'
    elif ours==common:merged=theirs;kind='prior_commercial_delta'
    elif theirs==common:merged=ours;kind='current_evolution_preserved'
    else:
        with tempfile.TemporaryDirectory(prefix='v2g-threeway-') as temp:
            t=Path(temp)
            for filename,data in [('current',ours),('ancestor',common),('commercial',theirs)]: (t/filename).write_bytes(data)
            merge=git('merge-file','--diff3','-p',str(t/'current'),str(t/'ancestor'),str(t/'commercial'))
        assert merge.returncode in (0,1),merge.stderr.decode(errors='replace')
        merged=merge.stdout;kind='three_way_merged' if merge.returncode==0 else 'conflict'
        if kind=='conflict':
            conflicts.append(name)
            dest=DOC/'conflitos'/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(merged)
    if kind!='conflict':prepared[name]=merged
    result.append({'file':name,'resolution':kind,'beforeSha256':sha(upstream.read_bytes()) if upstream.exists() else None,'afterSha256':sha(merged) if kind!='conflict' else None})
for name,data in prepared.items():
    dest=OUT/name
    if dest.exists() and norm(dest.read_bytes())==data:continue
    dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
(DOC/'reconciliacao.json').write_text(json.dumps({'baseCommit':base['baseCommit'],'priorBaseCommit':delta['baseCommit'],'files':result,'conflicts':conflicts,'published':False},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'files':len(result),'conflicts':conflicts,'resolutions':{kind:sum(r['resolution']==kind for r in result) for kind in sorted(set(r['resolution'] for r in result))}},ensure_ascii=False))
