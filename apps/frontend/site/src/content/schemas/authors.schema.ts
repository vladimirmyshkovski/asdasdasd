import z from "zod";

export const schema = z.object({
  title: z.string(),
  tags: z.array(z.string()),
  image: z.string().optional(),
});
