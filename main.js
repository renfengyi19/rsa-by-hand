import { startEncrypt } from './encrypt.js';
import { startKeys } from './keys.js';

const encrypt = startEncrypt({ onChange() {} });
startKeys({ onChange: (keys) => encrypt.setKeys(keys) });
