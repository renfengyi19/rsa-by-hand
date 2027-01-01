import { $, random, sum, table, unlock } from './page.js';
import {
  PRIMES,
  exponentProblem,
  gcdSteps,
  modulus,
  pairProblem,
  privateExponent,
  publicExponents,
} from './rsa.js';
import { focus, walkthrough } from './walkthrough.js';

/** Part 1: choose two primes and turn them into a key pair. Calls onChange with it, or null. */
export function startKeys({ onChange }) {
  const section = $('keys');
  let picked = [];

  const buttons = new Map();
  for (const prime of PRIMES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = prime;
    button.addEventListener('click', () => {
      if (picked.includes(prime)) picked = picked.filter((other) => other !== prime);
      else picked = [...picked, prime].slice(-2); // a third prime replaces the oldest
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
    undo();
    if (ready) start(p, q);
  }

  function undo() {
    $('key-pair').hidden = true;
    onChange(null);
  }

  function start(p, q) {
    const { n, phi } = modulus(p, q);
    let e;

    const multiply = () => ({
      title: 'Multiply the primes to get n',
      why: 'Everybody may know n. It is part of both keys.',
      question: sum('n = p × q'),
      answer: sum(`n = p × q = ${p} × ${q} = <b>${n}</b>`),
    });
    const findPhi = () => ({
      title: 'Work out φ(n)',
      why:
        `φ(n), “phi of n”, counts the numbers from 1 to ${n} that share no factor with ${n}. It is ` +
        'easy to work out if you know p and q, and it stays secret.',
      question: sum('φ(n) = (p − 1) × (q − 1)'),
      answer: sum(`φ(n) = (p − 1) × (q − 1) = ${p - 1} × ${q - 1} = <b>${phi}</b>`),
    });
    const chooseE = () => ({
      title: 'Choose the public number e',
      why:
        `Enter a number between 1 and φ(n) = ${phi} that shares no factor with ${phi}. In other ` +
        `words, gcd(e, ${phi}) must be 1. It does not have to be a prime. Note that it is φ(n) ` +
        'that matters here, not n.',
      ask: {
        label: 'e =',
        check(number) {
          const problem = exponentProblem(number, p, q);
          if (!problem) e = number;
          return { ok: !problem, working: gcdWorking(number, phi, problem) };
        },
        suggest: () => suggestExponent(p, q),
      },
    });
    const findD = () => ({
      title: 'Find the private number d',
      why: `d undoes e: e × d must leave 1 when divided by φ(n).`,
      question: sum(`${e} × d mod ${phi} = 1`),
      answer: privateWorking(e, phi),
    });

    walkthrough($('key-steps'), [multiply, findPhi, chooseE, findD], {
      onUndo: undo,
      onDone() {
        const { d } = privateExponent(e, phi);
        $('public-key').textContent = `e = ${e}, n = ${n}`;
        $('private-key').textContent = `d = ${d}, n = ${n}`;
        $('same-note').hidden = d !== e;
        $('key-pair').hidden = false;
        focus($('key-pair'));
        onChange({ n, e, d });
      },
    });
  }

  update();
}

function gcdWorking(e, phi, problem) {
  const { rows, divisor } = gcdSteps(phi, e);
  const note = problem ? `<p class="problem">${problem}</p>` : '';
  if (!divisor) return note; // not a number that can be tried at all
  const divisions = rows.map(
    ({ dividend, by, quotient, remainder }) =>
      `${dividend} = ${quotient} × ${by} + <b>${remainder}</b>`,
  );
  return (
    '<p>Keep dividing by the last remainder until it is 0. The last number you divided by is the gcd.</p>' +
    sum(divisions.join('<br />')) +
    sum(`gcd(${e}, ${phi}) = <b>${divisor}</b>` + (problem ? '' : ` ✓ So <b>e = ${e}</b> works.`)) +
    note
  );
}

function privateWorking(e, phi) {
  const { rows, count, d } = privateExponent(e, phi);
  return (
    (rows.length
      ? '<p>Use the same divisions again, and track how many times e gives each remainder.</p>' +
        table(
          'Finding d',
          ['Divide', 'So, modulo φ(n)'],
          rows.map((row) => ({
            cells: [
              `${row.dividend.remainder} = ${row.quotient} × ${row.divisor.remainder} + ${row.remainder}`,
              `${signed(row.count)} × ${e} ≡ ${row.remainder}`,
            ],
          })),
        )
      : '') +
    sum(
      count < 0
        ? `d = ${signed(count)} + ${phi} = <b>${d}</b> (adding φ(n) makes it positive)`
        : `d = <b>${d}</b>`,
    ) +
    sum(`Check: ${e} × ${d} = ${e * d} = ${(e * d - 1) / phi} × ${phi} + 1 ✓`)
  );
}

/** A small e, and one that differs from d if there is any. */
function suggestExponent(p, q) {
  const { phi } = modulus(p, q);
  const options = publicExponents(p, q);
  const better = options.filter((e) => privateExponent(e, phi).d !== e);
  return random(better.length ? better : options);
}

const signed = (number) => String(number).replace('-', '−');
