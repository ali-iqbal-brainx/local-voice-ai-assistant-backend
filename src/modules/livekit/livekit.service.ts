import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccessToken } from 'livekit-server-sdk';
import { randomUUID } from 'node:crypto';
import { DEFAULT_ROOM_PREFIX } from '../../common/constants/app.constants';
import { CreateTokenDto } from './dto/create-token.dto';

export interface LivekitTokenResponse {
  token: string;
  url: string;
  roomName: string;
}

@Injectable()
export class LivekitService {
  constructor(private readonly configService: ConfigService) {}

  async createToken(dto: CreateTokenDto): Promise<LivekitTokenResponse> {
    const apiKey =
      this.configService.get<string>('livekit.apiKey', { infer: true }) ?? '';
    const apiSecret =
      this.configService.get<string>('livekit.apiSecret', { infer: true }) ??
      '';
    const url =
      this.configService.get<string>('livekit.url', { infer: true }) ?? '';

    const roomName = dto.roomName ?? `${DEFAULT_ROOM_PREFIX}-${randomUUID()}`;

    const accessToken = new AccessToken(apiKey, apiSecret, {
      identity: dto.identity,
    });
    accessToken.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    const token = await accessToken.toJwt();

    return { token, url, roomName };
  }
}
