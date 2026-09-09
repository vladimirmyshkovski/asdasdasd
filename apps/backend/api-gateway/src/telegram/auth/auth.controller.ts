import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/**
 * Decision #1 (PR-B): proxy endpoints moved to `/telegram/proxy/*` —
 * see `apps/backend/api-gateway/src/telegram/proxy/telegram-proxy.controller.ts`.
 *
 * The previous `sendCodeByAppId` + `verifyCodeByAppId` handlers of this
 * controller now live at:
 *   - POST /telegram/proxy/auth/sendCode/:id  (LEGACY — uses `auth.proto`)
 *   - POST /telegram/proxy/auth/verify/:id   (LEGACY — uses `auth.proto`)
 * and the canonical current-auth flow uses the new `app.proto` path:
 *   - POST /telegram/proxy/apps/sendCode/:id
 *   - POST /telegram/proxy/apps/verify/:id
 *
 * This file is kept as an empty stub (controller class with no methods)
 * so old `ApiTags('telegram/auth')` Swagger refs don't break.
 *
 * Refs: docs/telegram/ARCHITECTURE_CONCERNS.md — Concern #1, Decision #1.
 */
@Controller('telegram/auth')
@ApiTags('telegram/auth')
export class TelegramAuthController {}
