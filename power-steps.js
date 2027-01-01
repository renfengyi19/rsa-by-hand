import { sum, table } from './page.js';
import { power } from './rsa.js';

/**
 * The three steps that work out base^exponent mod n, for walkthrough(). Both encryption and
 * decryption use them.
 */
export function powerSteps(base, exponent, n) {
  const { squares, products, result } = power(base, exponent, n);
  const used = squares.filter((square) => square.used);
  const raised = (size) => `${base}<sup>${size}</sup>`;

  const split = () => ({
    title: `Split the power ${exponent} into powers of two`,
    why: 'Multiplying that many times would take long with real keys. Squaring gets there much faster.',
    question: sum(`${exponent} = ? + ? + …, using only 1, 2, 4, 8, 16 and so on`),
    answer: sum(
      `${exponent} = ${used.map(({ size }) => size).join(' + ')}, so ${raised(exponent)} = ` +
        used.map(({ size }) => raised(size)).join(' × '),
    ),
  });

  const square = () => ({
    title: `Keep squaring, and keep only the remainder after dividing by ${n}`,
    why: 'Each row squares the answer of the row above. The highlighted rows are the ones we need.',
    question: sum(
      squares
        .slice(0, 4)
        .map(({ size }) => raised(size))
        .join(', ') + `${squares.length > 4 ? ', …' : ''} mod ${n}`,
    ),
    answer: table(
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
  });

  const multiply = () => ({
    title: 'Multiply the highlighted remainders',
    why: products.length
      ? `After each multiplication, keep only the remainder after dividing by ${n} again.`
      : 'There is only one, so there is nothing left to multiply.',
    question: sum(`${used.map(({ value }) => value).join(' × ')} mod ${n}`),
    answer:
      products
        .map(({ left, right, value }) =>
          sum(`${left} × ${right} = ${divide(left * right, n, `<b>${value}</b>`)}`),
        )
        .join('') || sum(`<b>${result}</b>`),
  });

  return { steps: [split, square, multiply], result };
}

/** "823543 = 254 × 3233 + 2361", or just the number if it is already smaller than n. */
function divide(number, n, remainder = number % n) {
  return number < n ? remainder : `${number} = ${Math.floor(number / n)} × ${n} + ${remainder}`;
}
