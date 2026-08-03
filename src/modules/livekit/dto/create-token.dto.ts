import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateTokenDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  identity: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message:
      'roomName may only contain letters, numbers, underscores, and hyphens',
  })
  roomName?: string;
}
