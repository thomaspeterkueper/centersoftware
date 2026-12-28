import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIntakeContext, canAdvanceReferral, canAdvanceCommission } from './intake-context.mjs';
const request = {version:1,source:'camaleo-website',offer:'hornetsecurity',intent:'preregistration-inquiry'};
test('accepts versioned approved contexts', () => {
  assert.deepEqual(parseIntakeContext(request), request);
  assert.ok(Object.isFrozen(parseIntakeContext(request)));
  assert.equal(parseIntakeContext({...request,offer:'placetel',intent:'referral-inquiry'}).offer,'placetel');
  assert.equal(parseIntakeContext({...request,offer:'ki-automatisierung',intent:'consultation'}).intent,'consultation');
});
test('rejects unknown offer, mismatched intent and unsupported version', () => {
  for (const patch of [{offer:'constructor'},{offer:'__proto__'},{offer:'placetel'},{version:2},{source:'other'},{offer:['hornetsecurity']}]) {
    assert.throws(() => parseIntakeContext({...request,...patch}), TypeError);
  }
});
test('rejects client tenant, personal data and tracking fields rather than silently accepting', () => {
  for (const extra of [{centerId:'example'},{email:'fiction@example.invalid'},{trackingId:'test'},{partnerReference:'fake'}]) {
    assert.throws(() => parseIntakeContext({...request,...extra}), TypeError);
  }
  assert.throws(() => parseIntakeContext(null), TypeError);
  assert.throws(() => parseIntakeContext(Object.create(request)), TypeError);
});
test('submission and partner confirmation cannot be skipped', () => {
  assert.equal(canAdvanceReferral('new','qualified'),true);
  assert.equal(canAdvanceReferral('prepared','submitted'),true);
  assert.equal(canAdvanceReferral('submitted','partner-confirmed'),true);
  assert.equal(canAdvanceReferral('new','partner-confirmed'),false);
  assert.equal(canAdvanceReferral('prepared','contract-confirmed'),false);
  assert.equal(canAdvanceReferral('closed-lost','qualified'),false);
  assert.equal(canAdvanceReferral('constructor','qualified'),false);
});
test('commission confirmation precedes payout and reversal stays distinct', () => {
  assert.equal(canAdvanceCommission('unknown','paid'),false);
  assert.equal(canAdvanceCommission('expected','paid'),false);
  assert.equal(canAdvanceCommission('expected','confirmed'),true);
  assert.equal(canAdvanceCommission('confirmed','paid'),true);
  assert.equal(canAdvanceCommission('paid','reversed'),true);
  assert.equal(canAdvanceCommission('cancelled','paid'),false);
});
