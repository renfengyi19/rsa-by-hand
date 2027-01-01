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

/** The divisions of Euclid's algorithm for gcd(a, b). The divisor is null if b is not usable. */
export function gcdSteps(a, b) {
  const rows = [];
  if (!Number.isInteger(b) || b < 1 || b > a) return { rows, divisor: null };
  while (b > 0) {
    const remainder = a % b;
    rows.push({ dividend: a, by: b, quotient: Math.floor(a / b), remainder });
    [a, b] = [b, remainder];
  }
  return { rows, divisor: a };
}

/** Why e cannot be the public exponent for these primes, or null if it can. */
export function exponentProblem(e, p, q) {
  const { phi } = modulus(p, q);
  if (!Number.isInteger(e) || e <= 1 || e >= phi) {
    return `Enter a whole number from 2 to ${phi - 1}.`;
  }
  const divisor = gcd(e, phi);
  if (divisor > 1) return `${e} and ${phi} can both be divided by ${divisor}. Try another number.`;
  if (e % cycle(p, q) === 1) {
    return `The gcd is fine, but with these primes ${e} leaves every message unchanged. Try another number.`;
  }
  return null;
}

/** Raising to the power 1 + any multiple of this changes nothing, modulo p × q. */
function cycle(p, q) {
  return modulus(p, q).phi / gcd(p - 1, q - 1);
}

/** The smallest few values that work as the public exponent e. */
export function publicExponents(p, q, limit = 8) {
  const { phi } = modulus(p, q);
  const found = [];
  for (let e = 3; e < phi && found.length < limit; e += 2) {
    if (!exponentProblem(e, p, q)) found.push(e);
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
