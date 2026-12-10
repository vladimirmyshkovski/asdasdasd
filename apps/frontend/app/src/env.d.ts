/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly GEL_AUTH_BASE_URL?: string;
  readonly GRAPHQL_API_URL?: string;
  readonly PUBLIC_POSTHOG_API_KEY?: string;
  readonly PUBLIC_POSTHOG_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
