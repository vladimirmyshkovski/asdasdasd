import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './channel.logger';
import {
  CreateTelegramChannelInputDto,
  CreateTelegramChannelOutputDto,
} from './dto/createTelegramChannel.dto';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  GetTelegramChannelByIdInputDto,
  GetTelegramChannelByIdOutputDto,
  GetTelegramChannelsByAccountInputDto,
  GetTelegramChannelsByAccountOutputDto,
} from './dto';
import {
  UpdateTelegramChannelByIdInputDto,
  UpdateTelegramChannelByIdOutputDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
} from './dto/updateTelegramChannelById.dto';
import {
  CreateTelegramChannelErrorResponse_ErrorCode,
  UpdateTelegramChannelByIdErrorResponse_ErrorCode,
} from './channel.pb';
import { ConstraintViolationError } from 'edgedb/dist/errors';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: TelegramChannelDatabaseProvider) {}

  async createTelegramChannel(
    input: CreateTelegramChannelInputDto,
  ): Promise<CreateTelegramChannelOutputDto> {
    try {
      return await this.database.createTelegramChannel(input);
    } catch (e: any) {
      if (e instanceof ConstraintViolationError)
        throw new Error(`channel ${input.username} already exists`);
      throw e;
    }
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
    return await this.database.getTelegramChannelById(input);
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountInputDto,
  ): Promise<GetTelegramChannelsByAccountOutputDto[]> {
    return await this.database.getTelegramChannelsByAccount(input);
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
