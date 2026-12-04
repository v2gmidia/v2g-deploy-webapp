from pathlib import Path
import hashlib,json

doc=Path(__file__).resolve().parent
root=doc.parents[2]
qa=root.parent/'webapp-contrato-calendario-qa-21-11'
base=json.loads((doc/'base-oficial.json').read_text(encoding='utf-8'))
snapshot=Path(base['candidate'])
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
official_changed=[r['file'] for r in base['files'] if not (snapshot/r['file']).is_file() or sha(snapshot/r['file'])!=r['sha256']]
qamanifest=json.loads((qa/'docs/qa/percurso-completo-comercial-24-11/manifesto-local.json').read_text())
qa_changed=[r['file'] for r in qamanifest['files'] if not (qa/r['file']).is_file() or sha(qa/r['file'])!=r['sha256']]
comparison=json.loads((doc/'reconciliacao-fontes.json').read_text())
states=comparison['counts']
assert sum(states.values())==663
assert len(base['files'])==620 and len(qamanifest['files'])==695
assert not official_changed and not qa_changed,(official_changed,qa_changed)
assert base['status']=='review_mapping_not_installable' and base['published'] is False and base['schemaApplied'] is False
observed=json.loads((doc/'estado-observado.json').read_text())
assert all(r['state']=='off' for r in observed['productionControls'])
assert observed['schema']['existingCommercialReady']==1
assert not any(observed['schema']['proposedTablesPresent'].values())
assert observed['schema']['officialAuthBodyMd5']!=observed['schema']['qaSqlExpectedAuthBodyMd5']
assert (doc/'REVISAO.md').is_file() and (doc/'preflight-somente-leitura.sql').is_file()
assert not list(snapshot.glob('.env*')) and not (snapshot/'.git').exists()
result={'date':'2026-11-24','verdict':'review_package_consistent_not_installable',
 'officialSourcesVerified':len(base['files']),'qaSourcesVerified':len(qamanifest['files']),
 'officialChanged':official_changed,'qaChanged':qa_changed,
 'previousPackageComparison':states,'productionControlsOff':len(observed['productionControls']),
 'functionalOfficialTestsRun':False,'officialIntegratedBuildRun':False,
 'migrationPrepared':False,'schemaApplied':False,'deployed':False,
 'knownGates':['source_reconciliation','official_adapters','additive_auth_contract_sql','official_local_integrated_proof','fresh_backup_restore_before_installation'],
 'scope':'Offline integrity and consistency; not a functional test of an official integration.'}
(doc/'resultado-verificacao.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))
