from pathlib import Path
import hashlib, json, re
import pymupdf

root = Path(__file__).resolve().parent
files = ['REVISAO-v2.pdf', 'PACOTE-JURIDICO-v2.pdf', 'PACOTE-CONTABILIZEI-v2.pdf']
result = {}
for name in files:
    doc = pymupdf.open(root / name)
    pages = []
    chosen = {0, len(doc) - 1}
    all_text = ''
    for i, page in enumerate(doc):
        text = page.get_text()
        all_text += text
        assert len(text.strip()) > 30, f'Pagina vazia em {name}:{i+1}'
        for block in page.get_text('dict')['blocks']:
            for line in block.get('lines', []):
                for span in line.get('spans', []):
                    x0, y0, x1, y1 = span['bbox']
                    assert x0 >= 0 and y0 >= 0 and x1 <= page.rect.width + 1 and y1 <= page.rect.height + 1, f'Fora da pagina {name}:{i+1}'
        plain = ' '.join(text.split())
        if 'Na saída antecipada por iniciativa da agência' in plain or 'Procedimento fiscal assistido' in plain or 'Contrato de gestão de anúncios para agência parceira' in plain:
            chosen.add(i)
        lines = text.strip().splitlines()
        pages.append({'page': i + 1, 'characters': len(text), 'first': lines[0], 'last': lines[-1]})
    plain = ' '.join(all_text.split())
    assert 'v2' in plain and '20%' in plain
    assert 'Se D1 mantiver' not in plain
    assert 'D3: incluir resumo mensal curto somente se aprovado' not in plain
    for i in sorted(chosen):
        doc[i].get_pixmap(matrix=pymupdf.Matrix(1.1, 1.1)).save(root / f'{Path(name).stem}-p{i+1:02}.png')
    result[name] = {'sha256': hashlib.sha256((root / name).read_bytes()).hexdigest(), 'pages': pages, 'pageBounds': 'OK', 'renderedPages': [i + 1 for i in sorted(chosen)]}

assert min(0.2 * (6 - 2) * 500, 500) == 400
assert min(0.2 * (6 - 1) * 500, 500) == 500
assert 2850 / 6 == 475 and 5280 / 12 == 440
(root / 'conferencia-pacotes-v2.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=True))
