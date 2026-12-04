from pathlib import Path
import hashlib,json
import pymupdf

root=Path(__file__).resolve().parent
doc=pymupdf.open(root/'REVISAO.pdf')
pages=[]
sections={}
for i,page in enumerate(doc):
    text=page.get_text()
    blocks=page.get_text('dict')['blocks']
    outside=[]
    for block in blocks:
        for line in block.get('lines',[]):
            for span in line.get('spans',[]):
                x0,y0,x1,y1=span['bbox']
                if x0<0 or y0<0 or x1>page.rect.width+1 or y1>page.rect.height+1:outside.append(span['text'])
    assert not outside,f'Conteudo fora da pagina {i+1}'
    assert len(text.strip())>30,f'Pagina vazia {i+1}'
    lines=text.strip().splitlines()
    pages.append({'page':i+1,'characters':len(text),'first':lines[0],'last':lines[-1]})
    for title in ['Contrato de gestão de anúncios para agência parceira','Procedimento fiscal assistido','Evidências e compatibilidade da revisão']:
        if title in ' '.join(text.split()):sections.setdefault(title,i+1)
for i in sorted({0,len(doc)-1,*[n-1 for n in sections.values()]}):
    doc[i].get_pixmap(matrix=pymupdf.Matrix(1,1)).save(root/f'pagina-{i+1:02}.png')
result={'pages':pages,'sections':sections,'pageBounds':'OK','sha256':hashlib.sha256((root/'REVISAO.pdf').read_bytes()).hexdigest()}
(root/'conferencia-documental.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=True))
