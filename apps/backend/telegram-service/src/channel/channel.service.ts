import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './channel.logger';
import {
  CreateTelegramChannelRequestDto,
  CreateTelegramChannelResponseDto,
} from './dto/createTelegramChannel.dto';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
} from './dto';
import {
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
} from './dto/updateTelegramChannelById.dto';
import {
  CreateTelegramChannelErrorResponse_ErrorCode,
  GetTelegramChannelByIdErrorResponse_ErrorCode,
  GetTelegramChannelsByAccountErrorResponse_ErrorCode,
  UpdateTelegramChannelByIdErrorResponse_ErrorCode,
} from './channel.pb';
import { ConstraintViolationError } from 'edgedb/dist/errors';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: TelegramChannelDatabaseProvider) {}

  async createTelegramChannel(
    request: CreateTelegramChannelRequestDto,
  ): Promise<CreateTelegramChannelResponseDto> {
    try {
      request.selected = request.selected === undefined && false; //костыль
      const channel = await this.database.createTelegramChannel(request);
      if (channel) {
        return {
          success: { ...channel },
        };
      }
      return {
        error: {
          message: '',
          code: CreateTelegramChannelErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    } catch (e: any) {
      if (e instanceof ConstraintViolationError)
        throw new Error(`channel ${request.username} already exists`);
      throw e;
    }
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    const channel = await this.database.getTelegramChannelById({
      id: input.id,
    });

    if (channel) {
      return {
        success: { ...channel, raw: String(channel.raw) },
      };
    }
    return {
      error: {
        message: '',
        code: GetTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    const channels = await this.database.getTelegramChannelsByAccount({
      account: input.account,
    });

    if (channels) {
      return {
        success: { channels },
      };
    }
    return {
      error: {
        message: '',
        code: GetTelegramChannelsByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }

  async updateTelegramChannelsById(
    input: UpdateTelegramChannelByIdRequestDto,
  ): Promise<UpdateTelegramChannelByIdResponseDto> {
    const channel = await this.database.updateTelegramChannelById(input);
    if (channel) {
      return {
        success: { ...channel },
      };
    }
    return {
      error: {
        message: '',
        code: UpdateTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }
}
