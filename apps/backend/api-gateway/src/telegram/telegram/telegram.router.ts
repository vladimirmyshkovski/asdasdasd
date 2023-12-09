/*
import { Injectable } from '@nestjs/common';
import { router, protectedProcedure } from '../trpc/trpc.init';
import { z } from 'zod';
import { TelegramService } from './telegram.service';

type TelegramRouterType = TelegramRouter['router'];

@Injectable()
export class TelegramRouter {
  constructor(private readonly telegramService: TelegramService) {}

  public readonly router = this.getRouter();

  getRouter() {
    return router({
      createTelegramApp: protectedProcedure
        .meta({ description: 'Add new Telegram application.' })
        .input(
          z.object({
            phone: z
              .string({ description: 'Phone' })
              .trim()
              .min(5)
              .max(25)
              .default('375299888524'),
            name: z.string({ description: 'Name' }).trim().min(5).max(25),
            apiId: z
              .string({ description: 'Api Id' })
              .trim()
              .min(5)
              .max(25)
              .default('24977168'),
            apiHash: z
              .string({ description: 'Api hash' })
              .trim()
              .min(5)
              .max(50)
              .default('8b5aa7b901c8ed3f23c0f1025d77dcf5'),
            password: z
              .string({ description: 'Account password' })
              .trim()
              .min(5)
              .max(25)
              .default('iddqd3133122'),
          }),
        )
        .mutation(async ({ ctx, input }) => {
          const account = ctx.user.userId as string;
          return await this.telegramService.createTelegramApp({
            ...input,
            account,
          });
        }),

      getTelegramApps: protectedProcedure
        .meta({ description: 'Get Telegram applications.' })
        .query(async ({ ctx }) => {
          const account = ctx.user.userId as string;
          return await this.telegramService.getTelegramAppsByAccount({
            account,
          });
        }),

      getAdminPublicChannels: protectedProcedure
        .meta({ description: 'Get admined public channels.' })
        .input(
          z.object({
            id: z.string({ description: 'Account' }).trim().min(5).max(25),
          }),
        )
        .query(async ({ input }) => {
          return await this.telegramService.getAdminedPublicChannels(input);
        }),

      verifyTelegramApp: protectedProcedure
        .meta({
           description: 'Verify application by confirmation code.',
        })
        .input(
          z.object({
            id: z.string({ description: 'Id' }).trim().min(1).max(50),
            code: z.string({ description: 'Code' }).trim().min(5).max(12),
          }),
        )
        .output(
          z.object({
            success: z
              .object({
                sent: z.boolean(),
              })
              .optional(),
            error: z
              .object({
                code: z.number(),
                message: z.string(),
              })
              .optional(),
          }),
        )
        .mutation(async ({ input }) => {
          return await this.telegramService.verifyTelegramApp(input);
        }),
    });
  }
}
*/
