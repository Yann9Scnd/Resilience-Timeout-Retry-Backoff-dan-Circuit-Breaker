import * as clocks from './clocks.js';
import * as sync from './sync.js';
import * as order from './order.js';
import * as lamport from './lamport.js';
import * as anomaly from './anomaly.js';

const MAP = { ...clocks, ...sync, ...order, ...lamport, ...anomaly };

export function createDiagram(name, root) {
  return MAP[name]?.(root) ?? null;
}
