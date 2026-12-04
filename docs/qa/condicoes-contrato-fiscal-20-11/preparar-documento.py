from pathlib import Path
import hashlib,json,re,sys

root=Path(__file__).resolve().parent
names=['REVISAO.md','MINUTA-B2B2B.md','PROCEDIMENTO-FISCAL.md','EVIDENCIAS.md','ENCAMINHAMENTO-JURIDICO.md','ENCAMINHAMENTO-CONTABILIZEI.md']
name=sys.argv[1]
assert name in names
raw=(root/name).read_text(encoding='utf-8-sig')
blocks=[]
for line in raw.splitlines():
    if not line.strip():continue
    if re.match(r'^\|[\s|:-]+\|$',line):continue
    level=0
    if line.startswith('# '):level=1
    elif line.startswith('## '):level=2
    bullet=line.startswith('- ')
    numbered=bool(re.match(r'^\d+\. ',line))
    if level:line=line[level+1:]
    elif bullet:line=line[2:]
    elif numbered:line=re.sub(r'^\d+\. ','',line)
    elif line.startswith('|'):
        parts=[s.strip() for s in line.strip('|').split('|')]
        if parts[0] in ['Tema','Ocorrência']:continue
        line=parts[0]+'. '+' '.join(parts[1:])
        bullet=True
    line=line.replace('**','').replace('`','')
    links=[]
    def link(match):
        links.append({'label':match.group(1),'url':match.group(2)})
        return match.group(1)
    line=re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)',link,line)
    blocks.append({'text':line,'level':level,'bullet':bullet,'numbered':numbered,'links':links,'contract':name=='MINUTA-B2B2B.md','file':name})
print(json.dumps({'blocks':blocks,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest()},ensure_ascii=True))
