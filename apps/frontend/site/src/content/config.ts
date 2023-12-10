import { defineCollection } from "astro:content";
import { authorsSchema, blogSchema, newsletterSchema } from "./schemas";

const blog = defineCollection({
  type: "content",
  schema: blogSchema,
});

const newsletter = defineCollection({
  type: "content",
  schema: newsletterSchema,
});

const authors = defineCollection({
  type: "data",
  schema: authorsSchema,
});

export const collections = { blog, newsletter, authors };
