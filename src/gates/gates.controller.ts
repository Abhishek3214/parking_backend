import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GatesService } from './gates.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('gates')
@UseGuards(AuthGuard)
export class GatesController {
  constructor(private readonly gatesService: GatesService) {}

  @Get('recommended')
  async getRecommendedGate(@Query('direction') direction: string) {
    return this.gatesService.getRecommendedGate(direction);
  }
}
