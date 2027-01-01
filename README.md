# RSA by hand

Make an RSA key pair from two small primes, encrypt a digit with it, and decrypt it again. Every
calculation is shown on the page.

**[Try it](https://renfengyi19.github.io/rsa-by-hand/)**

## What it shows

1. **Make keys.** Pick two primes below 100, or let chance decide. Work out n and φ(n),
   then enter your own e. The page checks that gcd(e, φ(n)) = 1 and finds d with the extended
   Euclidean algorithm.
2. **Encrypt.** Pick a digit and follow m^e mod n, worked out by repeated squaring.
3. **Decrypt.** Take the encrypted number along, or type one yourself, and follow c^d mod n.

Each step shows only its formula until you ask for the answer.

This is textbook RSA, for learning only. The primes are tiny and there is no padding, so it protects
nothing.

## Code

Plain HTML, CSS and JavaScript, with no libraries and no build step.

- [`rsa.js`](rsa.js): the maths, with no knowledge of the page. Each function returns its working.
- [`keys.js`](keys.js), [`encrypt.js`](encrypt.js), [`decrypt.js`](decrypt.js): the three parts
- [`walkthrough.js`](walkthrough.js): steps that show their working only when asked
- [`power-steps.js`](power-steps.js): the steps of a modular power, which encrypting and decrypting
  share
- [`page.js`](page.js): helpers for building the page

## Development

```sh
npm install
npm start          # then open http://localhost:8000
npm test           # the maths, for every pair of primes and every digit
npm run test:e2e   # the page in a browser; needs Google Chrome
```

The heading font is [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), under the
[SIL Open Font License](fonts/LICENSE.txt).
