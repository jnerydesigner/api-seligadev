import { Test, TestingModule } from '@nestjs/testing';
import { StaticHtmlService } from './static-html.service';

describe('StaticHtmlService', () => {
  let service: StaticHtmlService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StaticHtmlService],
    }).compile();

    service = module.get<StaticHtmlService>(StaticHtmlService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
