import hashlib
import json
from pathlib import Path
import shutil

base = Path('C:/Users/victo/v2g-deploy/webapp-contrato-calendario-qa-21-11')
destino = Path('C:/Users/victo/v2g-deploy/webapp-rotina-resumo-qa-25-11')
pacote = Path(__file__).parent
manifesto = json.loads((base / 'docs/qa/percurso-completo-comercial-24-11/manifesto-publicacao.json').read_text(encoding='utf-8-sig'))
fontes = [base / 'docs/qa/percurso-completo-comercial-24-11/build-isolado', base]
selecionados = []
for item in manifesto['files']:
    caminho = Path(item['file'])
    if caminho.is_absolute() or '..' in caminho.parts or caminho.name.startswith('.env'):
        raise RuntimeError('Caminho fora do pacote')
    fonte = next((p / caminho for p in fontes if (p / caminho).is_file() and hashlib.sha1((p / caminho).read_bytes()).hexdigest() == item['sha']), None)
    if fonte is None:
        raise RuntimeError('Fonte divergente: ' + item['file'])
    selecionados.append((fonte, destino / caminho))
if destino.exists():
    raise RuntimeError('Candidata ja existe; preservar e inspecionar')
for fonte, alvo in selecionados:
    alvo.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(fonte, alvo)
(pacote / 'base-verificada.json').write_text(json.dumps({'deployment': 'dpl_5uueD43HupvVzvjkCgT8hTXorC64', 'project': manifesto['project'], 'candidate': str(destino), 'filesVerified': len(selecionados), 'secretsCopied': False, 'published': False}, indent=2), encoding='utf-8')
print(json.dumps({'verifiedAndCopied': len(selecionados), 'candidate': str(destino)}))
