import { $, choices, goTo, random, step, sum, unlock } from './page.js';
import { powerSteps } from './power-steps.js';

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** Part 2: lock a digit with the public key. Calls onChange with what was sent, or null. */
export function startEncrypt({ onChange, onDeliver }) {
  const section = $('encrypt');
  let keys = null;
  let digit = null;

  const choose = (value) => {
    digit = value;
    update();
  };
  const mark = choices($('digits'), DIGITS, choose);
  $('random-digit').addEventListener('click', () => choose(random(DIGITS.slice(2))));

  $('deliver')?.addEventListener('click', () => {
    goTo($('decrypt'));
    onDeliver();
  });

  function update() {
    mark(digit);
    unlock(section, keys !== null);
    const ready = keys !== null && digit !== null;
    $('encrypt-result').hidden = !ready;
    if (!ready) {
      $('encrypt-steps').replaceChildren();
      onChange(null);
      return;
    }
    const { e, n } = keys;
    const { html, result } = powerSteps(digit, e, n);
    $('encrypt-steps').innerHTML =
      step(
        'Put your digit into the formula',
        `“mod ${n}” means: divide by ${n} and keep only the remainder.`,
        sum(`c = m<sup>e</sup> mod n = ${digit}<sup>${e}</sup> mod ${n}`),
      ) + html;
    $('encrypted').textContent = result;
    $('encrypt-note').textContent =
      result === digit
        ? `This is a weak spot of plain RSA: ${digit} encrypts to itself with this key. Real RSA ` +
          'mixes in random padding first. Try another digit too.'
        : `Anyone may see ${result}. To read your digit, they need the private number d.`;
    onChange({ digit, encrypted: result });
  }

  return {
    setKeys(newKeys) {
      keys = newKeys;
      update();
    },
  };
}
