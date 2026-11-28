import * as basic from './basic.js';
import * as time from './time.js';
import * as logic from './logical.js';

const MAP = {
  servers: basic.servers, physical: basic.physical, drift: basic.drift, offset: basic.offset, impact: basic.impact,
  sync: time.sync, ntp: time.ntp, mono: time.mono, log: time.log, ordering: time.ordering, skew: time.skew, causal: time.causal,
  logical: logic.logical, lamport: logic.lamport,
};

export function createDiagram(name, root) {
  return MAP[name]?.(root) ?? null;
}
