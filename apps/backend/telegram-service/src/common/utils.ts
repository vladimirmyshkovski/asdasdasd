import bigInt = require('big-integer');
import * as crypto from 'crypto';
import * as fsPromise from 'fs/promises';
import * as path from 'path';

export const randomBigInteger = (): bigInt.BigInteger => {
  const seed = crypto.randomBytes(8).readBigInt64BE();
  return bigInt(seed);
};

export const md5 = (contents: Buffer) =>
  crypto.createHash('md5').update(contents).digest('hex');

export const chunks = (buffer: Buffer, chunkSize: number) => {
  assert(Buffer.isBuffer(buffer), 'Buffer is required');
  assert(
    !isNaN(chunkSize) && chunkSize > 0,
    'Chunk size should be positive number',
  );

  const result = [];
  const len = buffer.length;
  let i = 0;

  while (i < len) {
    result.push(buffer.slice(i, (i += chunkSize)));
  }

  return result;
};

const assert = (cond: boolean, err: string) => {
  if (!cond) {
    throw new Error(err);
  }
};

export const getAllFileData = async (path: string): Promise<Buffer> => {
  const file = await fsPromise.open(path, 'r');
  const buffer: Buffer = await file.readFile();
  file.close();
  return buffer;
};

export const GetFullNameFromPath = (filePath: string): string => {
  return path.basename(filePath);
};

export const FILE_PART_SIZE = 65536;
