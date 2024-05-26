import bigInt = require('big-integer');
import * as crypto from 'crypto';

export const randomBigInteger = (): bigInt.BigInteger => {
  const seed = crypto.randomBytes(8).readBigInt64BE();
  return bigInt(seed);
};

export const md5 = (contents: Buffer) =>
  crypto.createHash('md5').update(contents).digest('hex');
