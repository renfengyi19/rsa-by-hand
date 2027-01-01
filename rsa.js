/**
 * Textbook RSA on small numbers. Each function returns its working as well as its answer, so that
 * the page can show it. Nothing here knows about the page.
 */

export const PRIMES = Array.from({ length: 100 }, (_, n) => n).filter(
  (n) => n > 1 && !Array.from({ length: n }, (_, i) => i).some((i) => i > 1 && n % i === 0),
);

/** n must be larger than any message, and the largest message is 9. */
const SMALLEST_MODULUS = 10;

export function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

/** Why two primes cannot be used together, or null if they can. */
export function pairProblem(p, q) {
  if (p === q) return 'The two primes must be different.';
  if (p * q < SMALLEST_MODULUS) {
    return `${p} × ${q} = ${p * q} is too small: n must be larger than the biggest digit, 9.`;
  }
  return null;
}

export function modulus(p, q) {
  return { n: p * q, phi: (p - 1) * (q - 1) };
}

/**
 * The smallest few values that work as the public exponent e. An e that is one more than a
 * multiple of both p - 1 and q - 1 is valid but leaves every message unchanged, so it is left out.
 */
export function publicExponents(p, q, limit = 8) {
  const { phi } = modulus(p, q);
  const cycle = phi / gcd(p - 1, q - 1);
  const found = [];
  for (let e = 3; e < phi && found.length < limit; e += 2) {
    if (gcd(e, phi) === 1 && e % cycle !== 1) found.push(e);
  }
  return found;
}

/**
 * Finds d, where e × d leaves 1 when divided by phi, with the extended Euclidean algorithm.
 * In each row, `count` × e leaves `remainder` when divided by phi.
 */
export function privateExponent(e, phi) {
  const rows = [];
  let previous = { remainder: phi, count: 0 };
  let current = { remainder: e, count: 1 };
  while (current.remainder > 1) {
    const quotient = Math.floor(previous.remainder / current.remainder);
    const next = {
      remainder: previous.remainder - quotient * current.remainder,
      count: previous.count - quotient * current.count,
    };
    rows.push({ dividend: previous, divisor: current, quotient, ...next });
    previous = current;
    current = next;
  }
  return { rows, count: current.count, d: ((current.count % phi) + phi) % phi };
}

/** base^exponent mod n by repeated squaring. */
export function power(base, exponent, n) {
  const squares = [];
  const products = [];
  let result = null;
  let value = base % n;
  for (let size = 1; size <= exponent; size *= 2) {
    if (size > 1) value = value ** 2 % n;
    const used = Math.floor(exponent / size) % 2 === 1;
    const from = squares.at(-1)?.value ?? null;
    squares.push({ size, from, value, used });
    if (!used) continue;
    if (result !== null) {
      products.push({ left: result, right: value, value: (result * value) % n });
    }
    result = result === null ? value : products.at(-1).value;
  }
  return { squares, products, result };
}
