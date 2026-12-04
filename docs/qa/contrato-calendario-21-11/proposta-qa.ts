import { createHash } from 'node:crypto';

/** Protótipo para revisão. Sem import pelo aplicativo, rede, banco ou cobrança.
 * Entradas representam leituras autenticadas do servidor; nunca usar dados
 * declarados pelo navegador como prova de autorização ou de assinatura. */
export type Termos = {
  orderId: string; contextId: string; contractorBusinessId: string;
  commercialSnapshotSha256: string; unitIds: string[];
  billingPeriod: 'monthly'; unitPriceCents: number; totalCents: number;
  serviceStart: string; firstDue: string; nextDue: string;
  agreementReference: string; agreedAt: string;
};
export type Modelo = { version: string; status: string; releasedAt: string; approvalReference: string };
export type Prova = {
  orderId: string; contextId: string; contractorBusinessId: string;
  termsSha256: string; templateVersion: string; status: string;
  documentId: string; pdfSha256: string; signedAt: string; verifiedAt: string;
  source: 'provider_signed_record' | 'operator_verified_external_document';
  verificationReference: string;
  requiredSigners: { id: string; party: 'v2g' | 'contractor'; powersReference: string }[];
  signedSignerIds: string[];
};
export type Escopo = {
  environment: string; project: string; orderId: string; contextId: string;
  contractorBusinessId: string; commercialSnapshotSha256: string; unitIds: string[];
  billingPeriod: string; totalCents: number;
  financial: { status: string; startedAt: string | null; customerId: string | null; chargeId: string | null; subscriptionId: string | null };
};
type Resultado = { state: 'blocked'; reasons: string[]; canCharge: false; canSend: false }
  | { state: 'ready_for_review'; termsSha256: string; firstDue: string; nextDue: string;
      previewSixCycles: string[]; canCharge: false; canSend: false };

const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const sha = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
function ids(v: unknown): v is string[] {
  return Array.isArray(v) && v.length > 0 && v.every(text) && new Set(v).size === v.length;
}
function sameIds(a: unknown, b: unknown) {
  return ids(a) && ids(b) && a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);
}
function isoDay(v: unknown): v is string {
  if (typeof v !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
function instant(v: unknown): number | null {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(v)) return null;
  if (!isoDay(v.slice(0, 10))) return null;
  const t = Date.parse(v); return Number.isFinite(t) ? t : null;
}
function monthAt(first: string, offset: number) {
  const d = new Date(first + 'T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + offset);
  return d.toISOString().slice(0, 10);
}

/** Hash dos termos exatos do instrumento, separado do snapshot comercial.
 * A futura integração deve calcular este mesmo conteúdo ao gerar/verificar o PDF. */
export function hashTermos(t: Termos): string {
  return createHash('sha256').update(JSON.stringify({
    version: 'v2g.contrato-calendario.qa.preview.v1',
    orderId: t.orderId, contextId: t.contextId, contractorBusinessId: t.contractorBusinessId,
    commercialSnapshotSha256: t.commercialSnapshotSha256, unitIds: [...t.unitIds].sort(),
    billingPeriod: t.billingPeriod, unitPriceCents: t.unitPriceCents, totalCents: t.totalCents,
    serviceStart: t.serviceStart, firstDue: t.firstDue, nextDue: t.nextDue,
    agreementReference: t.agreementReference, agreedAt: t.agreedAt,
  })).digest('hex');
}

export function prepararContratoCalendarioQa(input: {
  scope: Escopo; terms: Termos; model: Modelo | null; proof: Prova | null; now: string;
}): Resultado {
  const { scope: s, terms: t, model: m, proof: p } = input;
  const reasons: string[] = [];
  const fail = (): Resultado => ({ state: 'blocked', reasons: [...new Set(reasons)], canCharge: false, canSend: false });
  if (!s || !t) { reasons.push('context_missing'); return fail(); }
  if (s.environment !== 'qa' || s.project !== 'v2g-webapp-qa') reasons.push('qa_scope_required');
  if (![s.orderId, s.contextId, s.contractorBusinessId, t.orderId, t.contextId, t.contractorBusinessId].every(text)
    || s.orderId !== t.orderId || s.contextId !== t.contextId || s.contractorBusinessId !== t.contractorBusinessId
    || !sha(t.commercialSnapshotSha256) || s.commercialSnapshotSha256 !== t.commercialSnapshotSha256
    || !sameIds(s.unitIds, t.unitIds)) reasons.push('identity_or_units_mismatch');
  if (t.billingPeriod !== 'monthly' || s.billingPeriod !== 'monthly') reasons.push('monthly_only_for_this_preview');
  if (!ids(t.unitIds) || t.unitPriceCents !== 50000 || !Number.isSafeInteger(t.totalCents)
    || t.totalCents !== 50000 * t.unitIds.length || s.totalCents !== t.totalCents) reasons.push('price_mismatch');
  const now = instant(input.now), agreed = instant(t.agreedAt);
  const today = now === null ? null : new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(now));
  if (now === null || agreed === null || agreed > now! || !text(t.agreementReference)) reasons.push('agreement_evidence_missing');
  if (![t.serviceStart, t.firstDue, t.nextDue].every(isoDay) || t.serviceStart !== t.firstDue) reasons.push('calendar_mismatch');
  else if (Number(t.firstDue.slice(8)) > 28) reasons.push('end_of_month_policy_pending');
  else if (t.nextDue !== monthAt(t.firstDue, 1)) reasons.push('calendar_mismatch');
  if (today && isoDay(t.firstDue) && t.firstDue < today) reasons.push('missed_start_requires_new_agreement');
  if (!s.financial || s.financial.status !== 'awaiting_payment' || s.financial.startedAt !== null || s.financial.customerId !== null
    || s.financial.chargeId !== null || s.financial.subscriptionId !== null) reasons.push('existing_financial_intent_reconcile_only');
  const released = m ? instant(m.releasedAt) : null;
  if (!m || m.status !== 'released_for_signature' || !text(m.version) || /(?:revisao|minuta|teste|draft)/i.test(m.version)
    || !text(m.approvalReference) || released === null || (now !== null && released > now)) reasons.push('template_not_released');
  if (!p) reasons.push('signed_proof_missing');
  else {
    if (p.status !== 'signed' || !text(p.documentId) || !sha(p.pdfSha256) || !sha(p.termsSha256)
      || !['provider_signed_record', 'operator_verified_external_document'].includes(p.source)
      || !text(p.verificationReference)) reasons.push('signed_proof_incomplete');
    if (p.orderId !== s.orderId || p.contextId !== s.contextId || p.contractorBusinessId !== s.contractorBusinessId
      || p.templateVersion !== m?.version) reasons.push('document_scope_mismatch');
    if (!ids(t.unitIds) || p.termsSha256 !== hashTermos(t)) reasons.push('signed_terms_mismatch');
    const signers = p.requiredSigners;
    if (!Array.isArray(signers) || !ids(signers.map(v => v?.id))
      || !signers.every(v => v && ['v2g', 'contractor'].includes(v.party) && text(v.powersReference))
      || !signers.some(v => v?.party === 'v2g') || !signers.some(v => v?.party === 'contractor')
      || !sameIds(signers.map(v => v?.id), p.signedSignerIds)) reasons.push('all_authorized_signatures_required');
    const signed = instant(p.signedAt), verified = instant(p.verifiedAt);
    if (signed === null || verified === null || now === null || agreed === null || released === null
      || agreed > signed || released > signed || signed > verified || verified > now) reasons.push('signature_timeline_invalid');
  }
  if (reasons.length) return fail();
  return { state: 'ready_for_review', termsSha256: hashTermos(t), firstDue: t.firstDue, nextDue: t.nextDue,
    previewSixCycles: Array.from({ length: 6 }, (_, i) => monthAt(t.firstDue, i)), canCharge: false, canSend: false };
}
