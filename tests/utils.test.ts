import assert from 'node:assert/strict';
import { fc, formatPhone, maskDate, normalizePhone, parseBirthDate, parseNumber } from '../src/utils/format';
import { monthlyPayment } from '../src/utils/loan';

const today = new Date(2026, 10, 27);
assert.equal(monthlyPayment(250000, 3), 85000);
assert.equal(monthlyPayment(250000, 6), 43333);
assert.equal(monthlyPayment(250000, 12), 22500);
assert.equal(fc(250000).replace(/\u00A0/g, ' '), '250 000 FC');
assert.equal(maskDate('14051994'), '14/05/1994');
assert.equal(maskDate('1405'), '14/05');
assert.equal(parseBirthDate('14/05/1994', today).iso, '1994-05-14');
assert.ok(parseBirthDate('31/02/1994', today).error);
assert.ok(parseBirthDate('14/05/2015', today).error);
assert.ok(parseBirthDate('abc', today).error);
for (const p of ['97 123 4567', '0971234567', '+243 97 123 4567', '243971234567', '00243971234567']) {
  assert.equal(normalizePhone(p), '+243971234567', p);
}
assert.equal(normalizePhone('12345'), null);
assert.equal(normalizePhone('+243 77 123 4567'), null);
assert.equal(formatPhone('+243971234567'), '+243 97 123 4567');
assert.equal(parseNumber('1 500,5'), 1500.5);
assert.equal(parseNumber(''), null);
assert.equal(parseNumber('abc'), null);
console.log('utils: OK');
