import { step, sum, table } from './page.js';
import { power } from './rsa.js';

/** The three steps that work out base^exponent mod n, used by both encryption and decryption. */
export function powerSteps(base, exponent, n) {
  const { squares, products, result } = power(base, exponent, n);
  const used = squares.filter((square) => square.used);
  const raised = (size) => `${base}<sup>${size}</sup>`;

  const split = step(
    `Split the power ${exponent} into powers of two`,
    'Multiplying that many times would take long with real keys. Squaring gets there much faster.',
    sum(
      `${exponent} = ${used.map(({ size }) => size).join(' + ')}, so ${raised(exponent)} = ` +
        used.map(({ size }) => raised(size)).join(' × '),
    ),
  );

  const square = step(
    `Keep squaring, and keep only the remainder after dividing by ${n}`,
    'Each row squares the answer of the row above. The highlighted rows are the ones we need.',
    table(
      'Repeated squaring',
      ['Power', 'Working', 'Remainder'],
      squares.map(({ size, from, value, used: needed }) => ({
        off: !needed,
        cells: [
          raised(size),
          from === null ? divide(base, n) : `${from}² = ${divide(from ** 2, n)}`,
          `<b>${value}</b>`,
        ],
      })),
    ),
  );

  const multiply = step(
    'Multiply the highlighted remainders',
    products.length
      ? `After each multiplication, keep only the remainder after dividing by ${n} again.`
      : 'There is only one, so there is nothing left to multiply.',
    products
      .map(({ left, right, value }) =>
        sum(`${left} × ${right} = ${divide(left * right, n, `<b>${value}</b>`)}`),
      )
      .join('') || sum(`<b>${result}</b>`),
  );

  return { html: split + square + multiply, result };
}

/** "823543 = 254 × 3233 + 2361", or just the number if it is already smaller than n. */
function divide(number, n, remainder = number % n) {
  return number < n ? remainder : `${number} = ${Math.floor(number / n)} × ${n} + ${remainder}`;
}
