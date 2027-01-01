import { $, choices, random, step, sum, table, unlock } from './page.js';
import { PRIMES, modulus, pairProblem, privateExponent, publicExponents } from './rsa.js';

/** Part 1: choose two primes and turn them into a key pair. Calls onChange with it, or null. */
export function startKeys({ onChange }) {
  const section = $('keys');
  let picked = [];
  let e = null;

  const buttons = new Map();
  for (const prime of PRIMES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = prime;
    button.addEventListener('click', () => {
      if (picked.includes(prime)) picked = picked.filter((other) => other !== prime);
      else picked = [...picked, prime].slice(-2); // a third prime replaces the oldest
      e = null;
      update();
    });
    buttons.set(prime, button);
  }
  $('primes').replaceChildren(...buttons.values());

  $('random-primes').addEventListener('click', () => {
    // Very small primes work, but they make less interesting numbers.
    const large = PRIMES.filter((prime) => prime > 10);
    const p = random(large);
    picked = [p, random(large.filter((prime) => prime !== p))];
    e = null;
    update();
  });

  function update() {
    const [p, q] = picked;
    for (const [prime, button] of buttons) {
      button.ariaPressed = String(picked.includes(prime));
    }
    $('p').textContent = p ?? '?';
    $('q').textContent = q ?? '?';
    const problem = picked.length === 2 ? pairProblem(p, q) : null;
    $('primes-status').textContent =
      problem ?? ['Pick two primes.', 'Now pick a second one.', 'Good pair.'][picked.length];
    $('primes-status').classList.toggle('problem', problem !== null);
    const ready = picked.length === 2 && !problem;
    unlock(section, ready);
    onChange(ready ? showKeys(p, q) : null);
  }

  function showKeys(p, q) {
    const { n, phi } = modulus(p, q);
    const options = publicExponents(p, q);
    // Prefer a private key that differs from the public one.
    e ??= options.find((option) => privateExponent(option, phi).d !== option) ?? options[0];
    const { rows, count, d } = privateExponent(e, phi);

    $('modulus-steps').innerHTML =
      step(
        'Multiply the primes to get n',
        'Everybody may know n. It is part of both keys.',
        sum(`n = p × q = ${p} × ${q} = <b>${n}</b>`),
      ) +
      step(
        'Work out φ(n)',
        `φ(n), “phi of n”, counts the numbers from 1 to ${n} that share no factor with ${n}. ` +
          'It is easy to work out if you know p and q, and it stays secret.',
        sum(`φ(n) = (p − 1) × (q − 1) = ${p - 1} × ${q - 1} = <b>${phi}</b>`),
      );

    choices($('exponents'), options, (option) => {
      e = option;
      update();
      // The buttons were just replaced, so put the focus back on the one that was pressed.
      $('exponents').querySelector('[aria-pressed="true"]').focus();
    })(e);
    $('exponent-note').innerHTML = `gcd(${e}, ${phi}) = 1, so <b>e = ${e}</b> works.`;

    const euclid = table(
      'Finding d',
      ['Divide', 'So, modulo φ(n)'],
      rows.map((row) => ({
        cells: [
          `${row.dividend.remainder} = ${row.quotient} × ${row.divisor.remainder} + ${row.remainder}`,
          `${signed(row.count)} × ${e} ≡ ${row.remainder}`,
        ],
      })),
    );
    $('private-steps').innerHTML = step(
      'Find the private number d',
      `d undoes e: e × d must leave 1 when divided by φ(n). Keep dividing, starting with ` +
        `${phi} ÷ ${e}, until the remainder is 1. The last column tracks how many times e gives ` +
        'that remainder.',
      euclid +
        (count < 0
          ? sum(`d = ${signed(count)} + ${phi} = <b>${d}</b> (adding φ(n) makes it positive)`)
          : sum(`d = <b>${d}</b>`)) +
        sum(`Check: ${e} × ${d} = ${e * d} = ${(e * d - 1) / phi} × ${phi} + 1 ✓`),
    );

    $('public-key').textContent = `e = ${e}, n = ${n}`;
    $('private-key').textContent = `d = ${d}, n = ${n}`;
    return { n, e, d };
  }

  update();
}

const signed = (number) => String(number).replace('-', '−');
