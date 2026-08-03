import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { LivekitService } from './livekit.service';

describe('LivekitService', () => {
  let service: LivekitService;

  const configValues: Record<string, string> = {
    'livekit.apiKey': 'test-api-key',
    'livekit.apiSecret': 'test-api-secret-thats-long-enough',
    'livekit.url': 'wss://test.livekit.cloud',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LivekitService,
        {
          provide: ConfigService,
          useValue: { get: (key: string) => configValues[key] },
        },
      ],
    }).compile();

    service = module.get<LivekitService>(LivekitService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('mints a JWT and generates a room name when none is provided', async () => {
    const result = await service.createToken({ identity: 'alice' });

    expect(result.url).toBe('wss://test.livekit.cloud');
    expect(result.roomName).toMatch(/^voice-demo-/);
    expect(typeof result.token).toBe('string');
    expect(result.token.split('.')).toHaveLength(3);
  });

  it('respects an explicit room name', async () => {
    const result = await service.createToken({
      identity: 'alice',
      roomName: 'my-room',
    });

    expect(result.roomName).toBe('my-room');
  });
});
