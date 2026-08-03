import { Body, Controller, Post } from '@nestjs/common';
import { CreateTokenDto } from './dto/create-token.dto';
import { LivekitService, LivekitTokenResponse } from './livekit.service';

@Controller('livekit')
export class LivekitController {
  constructor(private readonly livekitService: LivekitService) {}

  @Post('token')
  createToken(@Body() dto: CreateTokenDto): Promise<LivekitTokenResponse> {
    return this.livekitService.createToken(dto);
  }
}
