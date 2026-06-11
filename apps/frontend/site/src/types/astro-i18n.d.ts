declare module "astro:i18n" {
  export const getRelativeLocaleUrl: (
    locale: string,
    path?: string,
    options?: any,
  ) => string;
  export const getAbsoluteLocaleUrl: (
    locale: string,
    path?: string,
    options?: any,
  ) => string;
  export const getRelativeLocaleUrlList: (
    path?: string,
    options?: any,
  ) => string[];
  export const getAbsoluteLocaleUrlList: (
    path?: string,
    options?: any,
  ) => string[];
  export const getPathByLocale: (locale: string) => string;
  export const getLocaleByPath: (path: string) => string;
  export const pathHasLocale: (path: string) => boolean;
  export const redirectToDefaultLocale: (
    context: any,
    statusCode?: number,
  ) => Response | undefined;
  export const notFound: (
    context: any,
    response?: Response,
  ) => Response | undefined;
  export const requestHasLocale: (context: any) => boolean;
  export const redirectToFallback: (
    context: any,
    response?: Response,
  ) => Response | undefined;
  export const middleware: (
    customOptions?: any,
  ) => (context: any, next: () => Promise<Response>) => Promise<Response>;
  export const normalizeTheLocale: (locale: string) => string;
  export const toCodes: (path: string) => string[];
  export const toPaths: (code: string) => string[];
}
