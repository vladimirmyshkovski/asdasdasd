import { ZodError } from 'zod';
import { ContentSchemaVersion1, IContentSchemaVersion1 } from './schemas';

export interface ParseRawInput {
  raw: string;
  versionId: '1' | '2';
}

export interface ParseObjectInput {
  data: IContentSchemaVersion1;
  versionId: '1' | '2';
}

export class ContentParser {
  constructor() {}

  async parseRaw(input: ParseRawInput): Promise<IContentSchemaVersion1> {
    const { raw, versionId } = input;
    if (versionId === '1') {
      try {
        return ContentSchemaVersion1.parse(raw);
      } catch (error) {
        if (error instanceof ZodError) {
        }
      }
    }
    throw new Error(`Non implemented versionId: ${versionId}`);
  }

  async parseObject(input: ParseObjectInput): Promise<ParseRawInput> {
    const { data, versionId } = input;
    if (versionId === '1') {
      try {
        const raw = JSON.stringify(data);
        const isValid = ContentSchemaVersion1.parse(raw);
        if (isValid) {
          return {
            raw,
            versionId
          };
        }
      } catch (error) {
        if (error instanceof ZodError) {
        }
      }
    }
    throw new Error(`Non implemented versionId: ${versionId}`);
  }
}
