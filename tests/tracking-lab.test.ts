import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SAMPLE_PRODUCT,
  createInitialEvents,
  evaluateAuditState,
  getScenarioDefinitions,
  pushFunnelEvent,
} from '../lib/tracking-lab.ts';

test('duplicate-purchase flags missing transaction_id and inflated revenue before fix', () => {
  const events = createInitialEvents('duplicate-purchase', false);
  const audit = evaluateAuditState('duplicate-purchase', events, false, 'en');

  assert.equal(audit.overallStatus, 'warning');
  assert.equal(audit.purchaseFireCount, 2);
  assert.equal(audit.reportedRevenue, SAMPLE_PRODUCT.price * 2);
  assert.equal(audit.expectedRevenue, SAMPLE_PRODUCT.price);

  const issueCodes = audit.issues.map((issue) => issue.code);
  assert.ok(issueCodes.includes('MISSING_TRANSACTION_ID'));
  assert.ok(issueCodes.includes('DUPLICATE_CONVERSION'));

  const adsTag = audit.tags.find((t) => t.tagId === 'AW-10948271');
  assert.equal(adsTag?.status, 'warning');
  assert.equal(adsTag?.fireCount, 2);
});

test('duplicate-purchase resolves cleanly and suppresses reloads once fix is applied', () => {
  const fixedInitial = createInitialEvents('duplicate-purchase', true);
  const afterExtraPurchase = pushFunnelEvent(
    fixedInitial,
    'purchase',
    'duplicate-purchase',
    true
  );

  const lastEvent = afterExtraPurchase[afterExtraPurchase.length - 1];
  assert.equal(lastEvent.event, 'purchase_suppressed');
  assert.equal(lastEvent.status, 'deduped');

  const audit = evaluateAuditState('duplicate-purchase', afterExtraPurchase, true, 'en');
  assert.equal(audit.overallStatus, 'verified');
  assert.equal(audit.issues.length, 0);
  assert.equal(audit.reportedRevenue, SAMPLE_PRODUCT.price);
  assert.equal(audit.purchaseFireCount, 1);
  assert.ok(audit.tags.every((tag) => tag.status === 'verified'));
});

test('consent-blocked blocks Google Ads and GA4 until Consent Mode v2 fix is applied', () => {
  const brokenEvents = createInitialEvents('consent-blocked', false);
  const brokenAudit = evaluateAuditState('consent-blocked', brokenEvents, false, 'vi');

  assert.equal(brokenAudit.overallStatus, 'blocked');
  assert.equal(brokenAudit.reportedRevenue, 0);
  assert.equal(brokenAudit.expectedRevenue, SAMPLE_PRODUCT.price);
  assert.ok(brokenAudit.issues.some((i) => i.code === 'CONSENT_AD_STORAGE_DENIED'));
  assert.equal(
    brokenAudit.tags.find((t) => t.tagId === 'AW-10948271')?.status,
    'blocked'
  );

  const fixedEvents = createInitialEvents('consent-blocked', true);
  const fixedAudit = evaluateAuditState('consent-blocked', fixedEvents, true, 'vi');

  assert.equal(fixedAudit.overallStatus, 'verified');
  assert.equal(fixedAudit.issues.length, 0);
  assert.equal(fixedAudit.reportedRevenue, SAMPLE_PRODUCT.price);
  assert.ok(fixedAudit.tags.every((tag) => tag.status === 'verified'));
});

test('healthy-setup verifies all tags and prevents duplicate purchase fires', () => {
  const events = createInitialEvents('healthy-setup', true);
  const afterReload = pushFunnelEvent(events, 'purchase', 'healthy-setup', true);
  const audit = evaluateAuditState('healthy-setup', afterReload, true, 'en');

  assert.equal(audit.overallStatus, 'verified');
  assert.equal(audit.issues.length, 0);
  assert.equal(audit.reportedRevenue, SAMPLE_PRODUCT.price);
  assert.equal(afterReload[afterReload.length - 1].event, 'purchase_suppressed');
  assert.equal(getScenarioDefinitions('en').length, 3);
  assert.equal(getScenarioDefinitions('vi').length, 3);
});
