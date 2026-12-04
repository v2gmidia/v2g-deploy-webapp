from pathlib import Path
import hashlib,json,re,html
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
import pypdfium2
from pypdf import PdfReader
from PIL import Image,ImageDraw

root=Path(__file__).resolve().parents[2]
source=root/'docs/qa/minuta-b2b2b-v3-elizabeth-25-11/MINUTA-B2B2B-v3.md'
out=root/'output/pdf'
out.mkdir(parents=True,exist_ok=True)
tmp=root/'tmp/pdfs'
pdf=out/'V2G-Minuta-B2B2B-v3-25-11-2026-REVISAO.pdf'
assert hashlib.sha256(source.read_bytes()).hexdigest().upper()=='630B4A11C04A633B5BB0047DB0927441F4C95D42A0E6A423209404C62710A2BD'
pdfmetrics.registerFont(TTFont('V2GArial','C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('V2GArialBold','C:/Windows/Fonts/arialbd.ttf'))
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='TextoV3',fontName='V2GArial',fontSize=10,leading=14.5,spaceAfter=8,textColor=colors.HexColor('#132539')))
styles.add(ParagraphStyle(name='TituloV3',fontName='V2GArialBold',fontSize=19,leading=23,spaceAfter=15,textColor=colors.HexColor('#051225')))
styles.add(ParagraphStyle(name='SecaoV3',fontName='V2GArialBold',fontSize=12,leading=16,spaceBefore=12,spaceAfter=8,keepWithNext=True,textColor=colors.HexColor('#0B40DA')))
paragraphs=[];story=[]
for line in source.read_text(encoding='utf-8').splitlines():
 if not line.strip():continue
 kind='TituloV3' if line.startswith('# ') else 'SecaoV3' if line.startswith('## ') else 'TextoV3'
 text=re.sub(r'^#{1,2} ','',line)
 text=re.sub(r'`([^`]+)`',r'\1',text)
 paragraphs.append(text)
 story.append(Paragraph(html.escape(text),styles[kind]))
def frame(canvas,doc):
 canvas.saveState();canvas.setFillColor(colors.HexColor('#52667B'));canvas.setFont('V2GArial',8)
 canvas.drawString(45,A4[1]-28,'V2G | MINUTA PARA REVISAO JURIDICA | v3 - 25/11/2026')
 canvas.setStrokeColor(colors.HexColor('#DCE3E9'));canvas.line(45,39,A4[0]-45,39)
 canvas.drawString(45,26,'Sem assinatura. Campos e revisao juridica/fiscal ainda pendentes.')
 canvas.drawRightString(A4[0]-45,26,f'Pagina {doc.page}')
 canvas.restoreState()
SimpleDocTemplate(str(pdf),pagesize=A4,rightMargin=45,leftMargin=45,topMargin=48,bottomMargin=52,title='V2G - Minuta B2B2B v3 para revisao',author='V2G').build(story,onFirstPage=frame,onLaterPages=frame)
doc=PdfReader(pdf)
extracted=' '.join(p.extract_text() for p in doc.pages)
norm=lambda t:re.sub(r'\s+','',t)
missing=[p[:80] for p in paragraphs if norm(p) not in norm(extracted)]
assert not missing,missing
thumbs=[]
render_doc=pypdfium2.PdfDocument(str(pdf))
for i,p in enumerate(render_doc):
 image=p.render(scale=1).to_pil().convert('RGB')
 image.save(tmp/f'minuta-v3-pagina-{i+1}.png')
 image.thumbnail((420,600));thumbs.append(image)
sheet=Image.new('RGB',(860,620*((len(thumbs)+1)//2)), '#cbd5e1')
for i,im in enumerate(thumbs):sheet.paste(im,(10+(i%2)*430,10+(i//2)*620))
sheet.save(tmp/'minuta-v3-contato.png')
proof={'pdf':str(pdf),'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'pdfSha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'pages':len(doc.pages),'paragraphs':len(paragraphs),'allParagraphsExtracted':not missing,'sent':False}
(out/'V2G-Minuta-B2B2B-v3-25-11-2026-prova.json').write_text(json.dumps(proof,indent=2),encoding='utf-8')
print(json.dumps(proof))
