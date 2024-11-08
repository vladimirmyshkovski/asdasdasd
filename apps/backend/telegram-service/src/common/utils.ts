import { WritableBufferStream } from '@myrotvorets/buffer-stream/dist/lib/writablebufferstream';
import bigInt = require('big-integer');
import * as crypto from 'crypto';
import * as fsPromise from 'fs/promises';
import * as path from 'path';
import SimpleThumbnail from 'simple-thumbnail-ts';
import {
  FileMetadata,
  ImageDementions,
} from '../channel/dto/filesDto/sendMedia.dto';
import * as Sharp from 'sharp';
import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';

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

export const getAllFileData = async (url: string): Promise<Buffer> => {
  if (url.startsWith('http')) return await downloadAllFileData(url);
  const stats = await fsPromise.stat(url);
  if (!stats.isFile())
    throw new Error('getAllFileData::wrong file url or path');
  const file = await fsPromise.open(url, 'r');
  const buffer: Buffer = await file.readFile();
  file.close();
  return buffer;
};

//'https://ws-cdn-video.rule34.xxx//images/6624/dc1eea34bcb311d5cddb6413edba81c1.mp4'

export const downloadAllFileData = (url: string): Promise<Buffer> => {
  const get = url.startsWith('https') ? https.get : http.get;
  return new Promise((resolve, reject) => {
    const wbf = new WritableBufferStream();
    get(url, function (response) {
      response.pipe(wbf);
      wbf.on('finish', () => {
        const bf = wbf.buffer;
        if (bf == null)
          reject(new Error('DownloadAllFileData buffer was null'));
        else resolve(bf);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
};

export const saveFileData = async (
  buffer: Buffer,
  path: string,
): Promise<void> => {
  await fsPromise.writeFile(path, buffer);
};

export const getFullNameFromPath = (filePath: string): string => {
  const paramsBegining = filePath.indexOf('?');
  if (paramsBegining != -1) filePath = filePath.substring(0, paramsBegining);
  return filePath.substring(filePath.lastIndexOf('/') + 1);
};

export const FILE_PART_SIZE = 65536;

export const compressBigImage = async (
  bigImage: FileMetadata,
  compressionCoefficient: number,
): Promise<Buffer> => {
  const d = bigImage.getDementions() as ImageDementions;
  const thumbBuffer = await Sharp(bigImage.GetFileBuffer())
    .resize({
      width: Math.round(d.width / compressionCoefficient),
      height: Math.round(d.height / compressionCoefficient),
    })
    .jpeg({ mozjpeg: true })
    .toBuffer();
  return thumbBuffer;
};

export const getVideoPreview = async (url: string): Promise<Buffer> => {
  const st = new SimpleThumbnail();
  const wbf = new WritableBufferStream();
  await st.generate(url, wbf, '250x?', {});
  const buffer = wbf.buffer;
  wbf.destroy();
  if (buffer) return buffer;
  else throw new Error('getVideoPreview::thumb buffer was null');
};

export type ArrayElement<ArrayType extends readonly unknown[]> =
  ArrayType extends readonly (infer ElementType)[] ? ElementType : never;

export type Pair<L, R> = {
  left: L;
  right: R;
};
////////////////////////////////////////////////////////////////////////

export const getBufferToKreyaString = (buffer: Buffer): string => {
  let x = [...buffer];
  const rst = 3 - (x.length % 3);
  x = new Array(rst).fill(0).concat(x);
  const bts = [];
  let y = 0;
  for (let i = x.length - 1; i >= 0; i--) {
    const current = x.length - 1 - i;
    let offset = 0;
    if (current % 3 === 0) offset = 6;
    else if (current % 3 === 1) offset = 4;
    else offset = 2;
    for (let j = 0; j < offset; j++) {
      const flag = (x[i] & (1 << j)) !== 0;
      if (flag) y = y | (1 << (j + (6 - offset)));
    }
    bts.push(y);
    y = x[i] >> offset;
    if (offset == 2) {
      bts.push(y);
      y = 0;
    }
  }
  const res = [];
  for (const bt of bts.reverse()) res.push(map[bt]);
  return res.join('');
};

const map = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
  'a',
  'b',
  'c',
  'd',
  'e',
  'f',
  'g',
  'h',
  'i',
  'j',
  'k',
  'l',
  'm',
  'n',
  'o',
  'p',
  'q',
  'r',
  's',
  't',
  'u',
  'v',
  'w',
  'x',
  'y',
  'z',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '+',
  '/',
];
