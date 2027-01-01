import { $, step, sum, unlock } from './page.js';
import { powerSteps } from './power-steps.js';

/** Part 3: open a number with the private key. */
export function startDecrypt() {
  const section = $('decrypt');
  const input = $('received');
  let keys = null;
  let sent = null;

  const clear = () => {
    $('decrypt-steps').replaceChildren();
    $('decrypt-result').hidden = true;
    $('decrypt-status').textContent = '';
  };
  const fill = () => {
    clear();
    input.value = sent.encrypted;
    input.focus({ preventScroll: true });
  };

  input.addEventListener('input', clear);
  $('use-sent').addEventListener('click', fill);
  $('decrypt-form').addEventListener('submit', (event) => {
    event.preventDefault();
    clear();
    const value = input.valueAsNumber;
    if (!Number.isInteger(value) || value < 0 || value >= keys.n) {
      $('decrypt-status').textContent = `Enter a whole number from 0 to ${keys.n - 1}.`;
      return;
    }
    show(value);
  });

  function show(value) {
    const { d, n } = keys;
    const { html, result } = powerSteps(value, d, n);
    $('decrypt-steps').innerHTML =
      step(
        'Put the number into the formula',
        'It is the same calculation as before, but with the private d instead of the public e.',
        sum(`m = c<sup>d</sup> mod n = ${value}<sup>${d}</sup> mod ${n}`),
      ) + html;
    $('decrypted').textContent = result;
    $('decrypt-note').textContent =
      value === sent.encrypted
        ? `That is the digit you encrypted. Raising to the power ${keys.e} and then to the power ` +
          `${d} brings every number back to where it started.`
        : `You received ${sent.encrypted}, not ${value}, so this is not your digit.`;
    $('decrypt-result').hidden = false;
  }

  return {
    deliver: fill,
    /** A new key or a new message makes whatever was decrypted before out of date. */
    setMessage(newKeys, newSent) {
      keys = newKeys;
      sent = newSent;
      input.value = '';
      clear();
      unlock(section, keys !== null && sent !== null);
      if (keys) $('decrypt-key').textContent = `d = ${keys.d}, n = ${keys.n}`;
    },
  };
}
