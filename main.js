import { startDecrypt } from './decrypt.js';
import { startEncrypt } from './encrypt.js';
import { startKeys } from './keys.js';

let keys = null;
const decrypt = startDecrypt();
const encrypt = startEncrypt({
  onChange: (sent) => decrypt.setMessage(keys, sent),
  onDeliver: () => decrypt.deliver(),
});
startKeys({
  onChange(newKeys) {
    keys = newKeys;
    encrypt.setKeys(keys);
  },
});

// Buttons that are visible from the start do nothing until now, so they start out disabled.
for (const button of document.querySelectorAll('button:disabled')) button.disabled = false;
