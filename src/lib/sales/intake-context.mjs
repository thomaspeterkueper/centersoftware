import { readFileSync } from 'node:fs';

// Offline contract prototype; not an HTTP endpoint and not authorization.
const catalog = JSON.parse(readFileSync(new URL('../../../docs/contracts/camaleo-website-intake-v1.json', import.meta.url), 'utf8'));
const keys = ['version', 'source', 'offer', 'intent'];
export function parseIntakeContext(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.getPrototypeOf(value) !== Object.prototype ||
      Object.keys(value).length !== keys.length ||
      !keys.every(key => Object.hasOwn(value, key))) throw new TypeError('Invalid intake context');
  const {version, source, offer, intent} = value;
  if (version !== catalog.version || source !== catalog.source ||
      typeof offer !== 'string' || typeof intent !== 'string' ||
      !Object.hasOwn(catalog.offers, offer) || !catalog.offers[offer].includes(intent)) {
    throw new TypeError('Unsupported intake context');
  }
  return Object.freeze({version, source, offer, intent});
}

// Domain states only. Real commands must check RBAC, center and supporting
// evidence transactionally in the server service; do not expose this as an API.
const transitions = {
  new: ['qualified', 'closed-lost'],
  qualified: ['prepared', 'closed-lost'],
  prepared: ['submitted', 'closed-lost'],
  submitted: ['partner-confirmed', 'closed-lost'],
  'partner-confirmed': ['contract-confirmed', 'closed-lost'],
  'contract-confirmed': ['closed-lost'],
  'closed-lost': []
};
const commissionTransitions = {
  unknown: ['expected', 'confirmed'],
  expected: ['confirmed', 'cancelled'],
  confirmed: ['paid', 'cancelled'],
  paid: ['reversed'],
  cancelled: [],
  reversed: []
};
function permitted(map, from, to) {
  return typeof from === 'string' && typeof to === 'string' &&
    Object.hasOwn(map, from) && map[from].includes(to);
}
export const canAdvanceReferral = (from, to) => permitted(transitions, from, to);
export const canAdvanceCommission = (from, to) => permitted(commissionTransitions, from, to);
