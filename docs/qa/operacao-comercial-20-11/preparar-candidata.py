"""Candidata local sobre o pacote QA publicado, sem env, Git ou banco remoto."""
from pathlib import Path
import json,hashlib,shutil

base=Path('C:/Users/victo/v2g-deploy/webapp-modelo-html-publicacao-qa-20-11')
testes=base.parent/'webapp-comercial-qa'
alvo=base.parent/'webapp-operacao-comercial-qa-20-11'
if alvo.exists():raise SystemExit('Candidata existe; nao sobrescrever.')
manifesto=json.loads((base/'docs/qa/modelo-html-publicacao-20-11/manifesto-deploy.json').read_text(encoding='utf-8'))['files']
alvo.mkdir()
for item in manifesto:
 nome=item['file'];p=base/nome
 if any(x.startswith('.env') for x in Path(nome).parts):raise SystemExit('Env proibido')
 if hashlib.sha1(p.read_bytes()).hexdigest()!=item['sha']:raise SystemExit('Base mudou: '+nome)
 d=alvo/nome;d.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,d)
for pasta in ['scripts/test-utils','supabase/migrations']:
 shutil.copytree(testes/pasta,alvo/pasta)
for nome in ['conferir-checkout-entrega-contexto-v1.mjs','conferir-recorrencia-nominal-v1.mjs',
 'conferir-financeiro-contexto-v1-servidor.mjs','conferir-financeiro-contexto-v1.mjs',
 'conferir-webhook-estorno-handler.mjs','conferir-acesso-pos-estorno.mjs','conferir-pedidos-nominais-operador.mjs',
 'conferir-preparo-assinatura.mjs','resolvedor-de-imports.mjs','resolvedor-hook.mjs']:
 shutil.copyfile(testes/'scripts'/nome,alvo/'scripts'/nome)
for pasta in ['docs/qa/comercial-v1','docs/qa/comercial-financeiro-v1','docs/qa/agencia-anunciante-piligrin',
 'docs/qa/cobertura-nominal-v1','docs/qa/recorrencia-nominal-v1']:
 for p in (testes/pasta).rglob('*.sql'):
  d=alvo/p.relative_to(testes);d.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,d)
saida=alvo/'docs/qa/operacao-comercial-20-11';saida.mkdir(parents=True)
(saida/'base-publicada.json').write_text(json.dumps({'deployment':'dpl_2Kw2m9wr4ciYHj4xMbaCTyU9mhGs','files':manifesto},indent=2),encoding='utf-8')
shutil.copyfile(base/'scripts/build-modelo-html-local.py',alvo/'scripts/build-operacao-local.py')
print(f'Candidata preparada: {len(manifesto)} fontes QA verificadas, apoio de testes local; nenhum env ou banco remoto.')
