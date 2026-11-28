import assert from 'node:assert/strict';
import { ntpDelay, ntpOffset, driftPerDay, lamportLocal, lamportSend, lamportRecv, hms } from './clock.js';
import { parse } from './markdown.js';
import { readFileSync } from 'node:fs';

assert.equal(ntpDelay(1000, 1060, 1062, 1102), 100);
assert.equal(ntpOffset(1000, 1060, 1062, 1102), ((60) + (-40)) / 2);
assert.ok(Math.abs(driftPerDay(50) - 4.32) < 1e-9);
assert.equal(lamportLocal(0), 1);
assert.equal(lamportSend(1), 2);
assert.equal(lamportRecv(0, 2), 3);
assert.equal(lamportRecv(5, 2), 6);
assert.equal(hms(3661), '01:01:01');

const slides = parse(readFileSync(new URL('../data/presentation.md', import.meta.url), 'utf8'));
assert.equal(slides.length, 20);
assert.equal(slides[10].layout, 'placeholder');
assert.equal(slides[19].layout, 'compare');
console.log('selfcheck ok');
