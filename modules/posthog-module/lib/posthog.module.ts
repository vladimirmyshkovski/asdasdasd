import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { PostHogService } from "./posthog.service";
import { PostHogInterceptor } from "./posthog.interceptor";
import { POSTHOG_TOKEN, POSTHOG_MODULE_OPTIONS } from "./posthog.constants";
import { PostHog } from "posthog-node";
import { PostHogModuleOptions } from "./posthog.interfaces";

export interface PostHogModuleAsyncOptions {
  useFactory: (
    ...args: any[]
  ) => Promise<PostHogModuleOptions> | PostHogModuleOptions;
  inject?: any[];
}

@Module({
  providers: [PostHogService],
  exports: [POSTHOG_TOKEN, PostHogService],
})
export class PostHogModule {
  static forRoot(options: PostHogModuleOptions): any {
    return {
      module: PostHogModule,
      providers: [
        {
          provide: POSTHOG_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: POSTHOG_TOKEN,
          useFactory: () => {
            const client = new PostHog(options.apiKey, {
              host: options.host ?? "https://us.i.posthog.com",
            });
            return client;
          },
        },
        PostHogService,
        {
          provide: APP_INTERCEPTOR,
          useClass: PostHogInterceptor,
        },
      ],
      exports: [POSTHOG_TOKEN, PostHogService],
      global: true,
    };
  }

  static forRootAsync(asyncOptions: PostHogModuleAsyncOptions): any {
    return {
      module: PostHogModule,
      providers: [
        {
          provide: POSTHOG_MODULE_OPTIONS,
          useFactory: asyncOptions.useFactory,
          inject: asyncOptions.inject ?? [],
        },
        {
          provide: POSTHOG_TOKEN,
          useFactory: (options: PostHogModuleOptions) => {
            const client = new PostHog(options.apiKey, {
              host: options.host ?? "https://us.i.posthog.com",
            });
            return client;
          },
          inject: [POSTHOG_MODULE_OPTIONS],
        },
        PostHogService,
        {
          provide: APP_INTERCEPTOR,
          useClass: PostHogInterceptor,
        },
      ],
      exports: [POSTHOG_TOKEN, PostHogService],
      global: true,
    };
  }
}
