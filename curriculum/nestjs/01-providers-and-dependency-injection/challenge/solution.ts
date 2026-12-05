import { Controller, Get, Injectable, Module } from '@nestjs/common';

@Injectable()
export class StatusService {
  private checks = 0;

  status(): { status: 'ok'; checks: number } {
    this.checks += 1;
    return { status: 'ok', checks: this.checks };
  }
}

@Controller('status')
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  @Get()
  getStatus() {
    return this.statusService.status();
  }
}

@Module({ controllers: [StatusController], providers: [StatusService] })
export class AppModule {}
