from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT.parent/'webapp-percurso-oficial-local-24-11';QA=ROOT.parent/'webapp-contrato-calendario-qa-21-11'
OLD=Path('C:/Users/victo/.codex/private-backups/v2g/2026-11-17-comercial-oficial-producao/source-webapp')
read=lambda p:p.read_text(encoding='utf-8')
def save(name,s):p=OUT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def conv(s):
 for a,b in [('contrato-calendario-qa','contrato-calendario-oficial'),('precontrato-qa','precontrato-oficial'),('recepcao-comercial-qa','recepcao-comercial-oficial'),('auth-retomada-comercial-qa','auth-retomada-comercial-oficial')]:s=s.replace(a,b)
 s=re.sub(r'\b\w*Qa\w*\b',lambda m:m[0] if 'NotaQa' in m[0] else m[0].replace('Qa','Oficial'),s)
 return s.replace('_qa','_v1').replace('v2g.precontrato.qa.v1','v2g.precontrato.oficial.v1').replace('CONTRACT_CALENDAR_QA_','CONTRACT_CALENDAR_V1_').replace('PRECONTRACT_QA_','PRECONTRACT_V1_').replace('AUTH_EMAIL_QA_','AUTH_EMAIL_V1_').replace('https://v2g-webapp-qa.vercel.app','https://app.v2gmidia.com.br')

# Documentação pode permanecer disponível com novas compras fechadas.
name='lib/contratacao/contrato-calendario-oficial.ts';s=read(OUT/name).replace('import {comercialV1Ativo} from "./ambiente-comercial-v1.ts";','import {identidadeComercialOficial} from "./ambiente-comercial-oficial-v1.ts";').replace('&&comercialV1Ativo(env)','&&identidadeComercialOficial(env)');save(name,s)
name='lib/auth-retomada-comercial-oficial.ts';s=read(OUT/name).replace('import {comercialV1Ativo} from "./contratacao/ambiente-comercial-v1";','import {contratoCalendarioOficialAtivo} from "./contratacao/contrato-calendario-oficial";').replace('env.V2G_COMMERCIAL_CONTRACT_CALENDAR_V1_ENABLED==="true"&&comercialV1Ativo(env)','contratoCalendarioOficialAtivo(env)').replace('na QA já autorizada','na identidade oficial autorizada');save(name,s)

name='lib/contratacao/checkout-contexto-v1.ts';s=conv(read(QA/name));old=read(OLD/name)
s=s.replace('import {pilotoNotaQaSolicitado,politicaPilotoNotaQa,pedidoDoPilotoNotaConfere} from "./piloto-nota-qa.ts";',next(line for line in old.splitlines() if 'ambiente-comercial-oficial-v1' in line))
a=s.index('export function checkoutContextoAtivo');b=s.index('\n}',a)+2
oa=old.index('export function checkoutContextoAtivo');ob=old.index('\n}',oa)+2
s=s[:a]+old[oa:ob]+s[b:]
a=s.index('  const pilot=');b=s.index('  if(!conferirPedidoCheckout',a);s=s[:a]+s[b:]
s=s.replace('    if(!await pilotAllowed())return {state:"disabled"};\n','').replace('    if(!await pilotAllowed())return {state:"pending_reconciliation"};\n','').replace('!await pilotAllowed()||!await contractAllowed(true)','!await contractAllowed(true)')
s=s.replace('  if(!checkoutContextoAtivo(env))return {state:"disabled"};','  if(!checkoutContextoAtivo(env))return {state:"disabled"};\n  if(identidadeComercialOficial(env)&&(order.contractor_type!=="agency"||order.billing_period!=="monthly"||order.payment_method!=="asaas_card"||ports.contract?.required!==true))return {state:"invalid"};')
qaurl='https://v2g-webapp-qa.vercel.app/contratar/finalizar'
s=s.replace('`https://app.v2gmidia.com.br/contratar/finalizar?pedido=${order.id}`','`${identidadeComercialOficial(env)?ORIGEM_COMERCIAL_OFICIAL:"https://v2g-webapp-qa.vercel.app"}/contratar/finalizar?pedido=${order.id}`').replace(':"https://app.v2gmidia.com.br/contratar/finalizar"',f':(identidadeComercialOficial(env)?`${{ORIGEM_COMERCIAL_OFICIAL}}/contratar/finalizar`:"{qaurl}")')
oa=old.index('export function consultaCheckoutContextoAtiva');ob=old.index('\n}',oa)+2;s+='\n'+old[oa:ob]+'\n';save(name,s)

name='lib/contratacao/checkout-contexto-v1-servidor.ts';s=conv(read(QA/name))
s=s.replace('import {asaasSandbox} from "./asaas-sandbox";','import {provedorContexto} from "./provedor-contexto-v1";\nimport {schemaComercialOficialPronto} from "./schema-comercial-oficial-v1";')
s=re.sub(r'^import .*piloto-nota-qa.*\n','',s,flags=re.M)
s=s.replace('    const client=await createClient(),auth=await client.auth.getUser();','    if(!await schemaComercialOficialPronto(createAdminClient()))return null;\n    const client=await createClient(),auth=await client.auth.getUser();')
s=s.replace('if(!snapshot||!await autorizarPilotoNotaQa(loaded.order.intake_context_id,loaded.order.id))return null;','if(!snapshot)return null;')
s=re.sub(r'^    if\(!await autorizarPilotoNotaQa.*\n','',s,flags=re.M).replace('if(pilotoNotaQaSolicitado()||contratoCalendarioOficialSolicitado())','if(contratoCalendarioOficialSolicitado())')
s=s.replace('  const admin=createAdminClient(),order=loaded.order;','  const admin=createAdminClient(),order=loaded.order;\n  if(!await schemaComercialOficialPronto(admin)||!contratoCalendarioOficialAtivo())return {state:"disabled" as const};\n  const transport=provedorContexto("purchase");')
s=s.replace('!["legacy","enrolled"].includes(contract.state)','contract.state!=="enrolled"')
s=re.sub(r'^    authorizePilot:.*\n','',s,flags=re.M)
s=s.replace('transport:asaasSandbox','transport').replace('date,asaasSandbox','date,transport').replace('id,asaasSandbox','id,transport')
s=s.replace('try {\n    const payment=await asaasSandbox(', 'try {\n    const transport=provedorContexto("read");\n    const payment=await transport(').replace('const qr=await asaasSandbox(', 'const qr=await transport(');save(name,s)

for name in ['app/(protected)/gestor/page.tsx','app/(protected)/gestor/Gestor.module.css']:
 save(name,conv(read(QA/name)))
name='lib/contratacao/vincular.ts';s=conv(read(QA/name));s=s.replace('zskpijnqgkqwxksqmzmf','ushccxpoxjikzqnwhgfd').replace('banco QA','banco oficial');save(name,s)

# Criar pedido pelo adaptador antigo não contorna a matrícula documental.
name='app/contratar/financeiro-actions.ts';s=conv(read(QA/name));s=re.sub(r'^import .*piloto-nota-qa.*\n','',s,flags=re.M)
s=s.replace('import {contratoCalendarioOficialAtivo}', 'import {contratoCalendarioOficialAtivo}')
s=s.replace('    const {data:{user}}=await (await createClient()).auth.getUser();','    const {data:{user},error}=await (await createClient()).auth.getUser();\n    if(error||!user?.email_confirmed_at||!contratoCalendarioOficialAtivo())return {erro:"Confirme o cadastro antes do contrato."};')
s=s.replace('    if(!await autorizarPilotoNotaQa(reference))return {erro:"Esta contratação ainda não está liberada para este acesso."};\n','')
s=s.replace('"criar_pedido_contexto_v1",{p_context:reference,p_session_hash:secret ? hashComercial(secret) : null,','"preparar_pedido_precontrato_v1",{p_context:reference,')
save(name,s)

# UI oficial conserva a identidade existente sem afirmar efeitos que estão OFF.
name='app/contratar/finalizar/page.tsx';s=read(OUT/name).replace('Ambiente de teste QA. Compras públicas não foram liberadas.','Contratação em preparação. A disponibilidade do pagamento é conferida abaixo.').replace('} sandbox turnstileSiteKey','} sandbox={false} turnstileSiteKey').replace('QR Code Pix deste pedido de teste','QR Code Pix deste pedido');save(name,s)
name='app/contratar/pagamento/PagamentoFormulario.tsx';s=conv(read(QA/name)).replace('quero iniciar este pagamento de teste.','quero iniciar este pagamento.');save(name,s)
name='app/contratar/cadastro/actions.ts';s=read(OUT/name).replace('A confirmação está limitada ao cadastro autorizado para este teste QA.','A confirmação está limitada à contratação autorizada nesta preparação.');save(name,s)
print('Adaptações oficiais locais concluídas; sem efeito externo.')
