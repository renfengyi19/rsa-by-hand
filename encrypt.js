import { $, choices, goTo, random, sum, unlock } from './page.js';
import { powerSteps } from './power-steps.js';
import { focus, walkthrough } from './walkthrough.js';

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

  $('deliver').addEventListener('click', () => {
    goTo($('decrypt'));
    onDeliver();
  });

  function update() {
    mark(digit);
    unlock(section, keys !== null);
    undo();
    if (keys === null || digit === null) {
      $('encrypt-steps').replaceChildren();
      return;
    }
    const { e, n } = keys;
    const { steps, result } = powerSteps(digit, e, n);
    const formula = () => ({
      title: 'Put your digit into the formula',
      why: `“mod ${n}” means: divide by ${n} and keep only the remainder.`,
      question: sum('c = m<sup>e</sup> mod n'),
      answer: sum(`c = m<sup>e</sup> mod n = ${digit}<sup>${e}</sup> mod ${n}`),
    });
    walkthrough($('encrypt-steps'), [formula, ...steps], { onDone: () => finish(result) });
  }

  function undo() {
    $('encrypt-result').hidden = true;
    onChange(null);
  }

  function finish(result) {
    $('encrypted').textContent = result;
    $('encrypt-note').textContent =
      result === digit
        ? `This is a weak spot of plain RSA: ${digit} encrypts to itself with this key. Real RSA ` +
          'mixes in random padding first. Try another digit too.'
        : `Anyone may see ${result}. To read your digit, they need the private number d.`;
    $('encrypt-result').hidden = false;
    focus($('encrypt-result'));
    onChange({ digit, encrypted: result });
  }

  return {
    setKeys(newKeys) {
      keys = newKeys;
      update();
    },
  };
}
