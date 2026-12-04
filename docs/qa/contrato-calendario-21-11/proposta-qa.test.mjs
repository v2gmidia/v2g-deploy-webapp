import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashTermos, prepararContratoCalendarioQa as prepare } from './proposta-qa.ts';

function fixture() {
  const terms = { orderId: 'order-local', contextId: 'context-local', contractorBusinessId: 'agency-local',
    commercialSnapshotSha256: 'a'.repeat(64), unitIds: ['unit-a'], billingPeriod: 'monthly',
    unitPriceCents: 50000, totalCents: 50000, serviceStart: '2026-11-21', firstDue: '2026-11-21',
    nextDue: '2026-12-21', agreementReference: 'fixture-only-agreement', agreedAt: '2026-11-20T10:00:00Z' };
  return { scope: { environment: 'qa', project: 'v2g-webapp-qa', orderId: terms.orderId, contextId: terms.contextId,
    contractorBusinessId: terms.contractorBusinessId, commercialSnapshotSha256: terms.commercialSnapshotSha256,
    unitIds: [...terms.unitIds], billingPeriod: 'monthly', totalCents: terms.totalCents,
    financial: { status: 'awaiting_payment', startedAt: null, customerId: null, chargeId: null, subscriptionId: null } }, terms,
    model: { version: 'fixture-approved-model-v1', status: 'released_for_signature',
      releasedAt: '2026-11-20T09:00:00Z', approvalReference: 'fixture-only-approval' },
    proof: { orderId: terms.orderId, contextId: terms.contextId, contractorBusinessId: terms.contractorBusinessId,
      termsSha256: hashTermos(terms), templateVersion: 'fixture-approved-model-v1', status: 'signed',
      documentId: 'fixture-only-document', pdfSha256: 'b'.repeat(64), signedAt: '2026-11-21T12:00:00Z',
      verifiedAt: '2026-11-21T12:01:00Z', source: 'operator_verified_external_document', verificationReference: 'fixture-only-verification',
      requiredSigners: [{ id: 'signer-v2g', party: 'v2g', powersReference: 'fixture-powers-v2g' },
        { id: 'signer-agency', party: 'contractor', powersReference: 'fixture-powers-agency' }],
      signedSignerIds: ['signer-v2g', 'signer-agency'] }, now: '2026-11-21T12:02:00Z' };
}
test('prepaid monthly proposal accepts signed context before payment without enabling anything', () => {
  const f = fixture(), before = structuredClone(f), r = prepare(f);
  assert.equal(r.state, 'ready_for_review'); assert.equal(r.canCharge, false); assert.equal(r.canSend, false);
  assert.deepEqual(r.previewSixCycles, ['2026-11-21', '2026-12-21', '2027-01-21', '2027-02-21', '2027-03-21', '2027-04-21']);
  assert.deepEqual(f, before);
});
const blocked = [
  ['production environment', f => f.scope.environment = 'production', 'qa_scope_required'],
  ['official project', f => f.scope.project = 'v2g-deploy-webapp', 'qa_scope_required'],
  ['another agency', f => f.scope.contractorBusinessId = 'other', 'identity_or_units_mismatch'],
  ['another context', f => f.scope.contextId = 'other', 'identity_or_units_mismatch'],
  ['another order', f => f.scope.orderId = 'other', 'identity_or_units_mismatch'],
  ['another advertiser unit', f => f.scope.unitIds = ['other'], 'identity_or_units_mismatch'],
  ['duplicate unit', f => f.terms.unitIds.push('unit-a'), 'identity_or_units_mismatch'],
  ['commercial snapshot changed', f => f.scope.commercialSnapshotSha256 = 'c'.repeat(64), 'identity_or_units_mismatch'],
  ['amount changed', f => f.terms.totalCents = 1, 'price_mismatch'],
  ['wrong unit price', f => f.terms.unitPriceCents = 1, 'price_mismatch'],
  ['prepaid annual outside proposal', f => f.terms.billingPeriod = 'annual_upfront', 'monthly_only_for_this_preview'],
  ['today does not replace agreed date', f => f.terms.firstDue = '2026-11-22', 'calendar_mismatch'],
  ['different next due', f => f.terms.nextDue = '2026-12-01', 'calendar_mismatch'],
  ['invalid date', f => f.terms.firstDue = f.terms.serviceStart = '2026-02-30', 'calendar_mismatch'],
  ['missed start', f => f.now = '2026-11-22T12:02:00Z', 'missed_start_requires_new_agreement'],
  ['ambiguous time', f => f.now = '2026-11-21T12:02:00', 'agreement_evidence_missing'],
  ['missing agreement', f => f.terms.agreementReference = '', 'agreement_evidence_missing'],
  ['existing charge', f => f.scope.financial.chargeId = 'pay_existing', 'existing_financial_intent_reconcile_only'],
  ['existing provider customer', f => f.scope.financial.customerId = 'cus_existing', 'existing_financial_intent_reconcile_only'],
  ['existing reservation', f => f.scope.financial.startedAt = f.now, 'existing_financial_intent_reconcile_only'],
  ['existing subscription', f => f.scope.financial.subscriptionId = 'sub_existing', 'existing_financial_intent_reconcile_only'],
  ['paid old order', f => f.scope.financial.status = 'payment_approved', 'existing_financial_intent_reconcile_only'],
  ['commercial approval alone', f => f.model.status = 'commercial_approved', 'template_not_released'],
  ['current draft is not signature release', f => f.model.version = 'b2b2b-revisao-2026-11-20-v2', 'template_not_released'],
  ['no proof', f => f.proof = null, 'signed_proof_missing'],
  ['partial signatures', f => f.proof.status = 'partially_signed', 'signed_proof_incomplete'],
  ['proof of other agency', f => f.proof.contractorBusinessId = 'other', 'document_scope_mismatch'],
  ['proof of other order', f => f.proof.orderId = 'other', 'document_scope_mismatch'],
  ['different signed terms', f => f.proof.termsSha256 = 'd'.repeat(64), 'signed_terms_mismatch'],
  ['different template', f => f.proof.templateVersion = 'other', 'document_scope_mismatch'],
  ['missing signature', f => f.proof.signedSignerIds.pop(), 'all_authorized_signatures_required'],
  ['unknown signer', f => f.proof.signedSignerIds[1] = 'other', 'all_authorized_signatures_required'],
  ['missing authority', f => f.proof.requiredSigners[1].powersReference = '', 'all_authorized_signatures_required'],
  ['no contracting party', f => f.proof.requiredSigners[1].party = 'v2g', 'all_authorized_signatures_required'],
  ['signature before agreement', f => f.proof.signedAt = '2026-11-19T12:00:00Z', 'signature_timeline_invalid'],
  ['signature in future', f => f.proof.signedAt = '2026-11-22T12:00:00Z', 'signature_timeline_invalid'],
  ['bad signature calendar date', f => f.proof.signedAt = '2026-02-30T12:00:00Z', 'signature_timeline_invalid'],
  ['no source reference', f => f.proof.verificationReference = '', 'signed_proof_incomplete'],
  ['invalid PDF hash', f => f.proof.pdfSha256 = 'bad', 'signed_proof_incomplete'],
];
for (const [label, mutate, reason] of blocked) test(label, () => {
  const f = fixture(); mutate(f); const r = prepare(f);
  assert.equal(r.state, 'blocked'); assert.ok(r.reasons.includes(reason));
  assert.equal(r.canCharge, false); assert.equal(r.canSend, false);
});
for (const day of ['29', '30', '31']) test(`day ${day} awaits explicit end-of-month policy`, () => {
  const f = fixture(); f.terms.firstDue = f.terms.serviceStart = `2027-01-${day}`;
  f.terms.nextDue = '2027-02-28'; f.proof.termsSha256 = hashTermos(f.terms);
  assert.ok(prepare(f).reasons.includes('end_of_month_policy_pending'));
});
test('reordered unit IDs preserve hash and same set, while added units cannot reuse signed proof', () => {
  const f = fixture(); f.terms.unitIds = f.scope.unitIds = ['unit-a', 'unit-b'];
  f.terms.totalCents = f.scope.totalCents = 100000; f.proof.termsSha256 = hashTermos(f.terms);
  f.terms.unitIds = ['unit-b', 'unit-a']; assert.equal(prepare(f).state, 'ready_for_review');
  f.terms.unitIds.push('unit-c'); f.scope.unitIds = [...f.terms.unitIds];
  f.terms.totalCents = f.scope.totalCents = 150000;
  assert.ok(prepare(f).reasons.includes('signed_terms_mismatch'));
});
test('calendar uses Sao Paulo date, not the UTC rollover', () => {
  const f = fixture(); f.now = '2026-11-22T01:30:00Z';
  assert.equal(prepare(f).state, 'ready_for_review');
});
test('unknown state fails without mutating the financial reservation', () => {
  const f = fixture(); f.scope.financial.status = 'unknown'; const before = structuredClone(f);
  assert.equal(prepare(f).state, 'blocked'); assert.deepEqual(f, before);
});
