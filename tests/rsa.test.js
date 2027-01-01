import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PRIMES,
  gcd,
  modulus,
  pairProblem,
  power,
  privateExponent,
  publicExponents,
} from '../rsa.js';

test('there are 25 primes below 100', () => {
  assert.equal(PRIMES.length, 25);
  assert.deepEqual(PRIMES.slice(0, 5), [2, 3, 5, 7, 11]);
  assert.equal(PRIMES.at(-1), 97);
});

test('unusable pairs are explained', () => {
  assert.match(pairProblem(7, 7), /different/);
  assert.match(pairProblem(2, 3), /too small/);
  assert.equal(pairProblem(2, 5), null);
});

test('the textbook example with p = 61 and q = 53', () => {
  assert.deepEqual(modulus(61, 53), { n: 3233, phi: 3120 });
  assert.equal(privateExponent(17, 3120).d, 2753);
  assert.equal(power(65, 17, 3233).result, 2790);
  assert.equal(power(2790, 2753, 3233).result, 65);
});

test('every digit survives the round trip for every pair of primes and every e on offer', () => {
  for (const p of PRIMES) {
    for (const q of PRIMES) {
      if (pairProblem(p, q)) continue;
      const { n, phi } = modulus(p, q);
      const exponents = publicExponents(p, q);
      assert.ok(exponents.length > 0, `no e for ${p} and ${q}`);
      for (const e of exponents) {
        assert.equal(gcd(e, phi), 1);
        const { d } = privateExponent(e, phi);
        assert.equal((e * d) % phi, 1);
        let changed = 0;
        for (let m = 0; m <= 9; m++) {
          const c = power(m, e, n).result;
          if (c !== m) changed++;
          assert.equal(power(c, d, n).result, m);
        }
        assert.ok(changed > 0, `e = ${e} hides nothing for ${p} and ${q}`);
      }
    }
  }
});

test('the working adds up', () => {
  for (const { dividend, divisor, quotient, remainder, count } of privateExponent(17, 3120).rows) {
    assert.equal(dividend.remainder, quotient * divisor.remainder + remainder);
    assert.equal((((count * 17) % 3120) + 3120) % 3120, remainder);
  }
  const { squares, products, result } = power(7, 13, 55);
  assert.deepEqual(
    squares.filter((s) => s.used).map((s) => s.size),
    [1, 4, 8],
  );
  assert.equal(products.length, 2);
  assert.equal(result, Number(7n ** 13n % 55n));
});
