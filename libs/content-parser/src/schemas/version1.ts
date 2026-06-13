import { z } from "zod";

export const ContentSchemaVersion1 = z.object({
  files: z.array(
    z.object({
      messageId: z.string(),
    }),
  ),
  groopId: z.string(),
});

export type IContentSchemaVersion1 = z.infer<typeof ContentSchemaVersion1>;
