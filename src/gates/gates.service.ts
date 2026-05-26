import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GatesService {
  constructor(private readonly prisma: PrismaService) {}

  async getRecommendedGate(direction: string) {
    if (!direction) {
      throw new BadRequestException('Direction query parameter is required');
    }

    const validDirections = ['east', 'west', 'north', 'south'];
    const formattedDirection = direction.toLowerCase();

    if (!validDirections.includes(formattedDirection)) {
      throw new BadRequestException(`Invalid direction. Must be one of: ${validDirections.join(', ')}`);
    }

    const gate = await this.prisma.gate.findFirst({
      where: { direction: formattedDirection },
      orderBy: { current_traffic: 'asc' },
    });

    if (!gate) {
      throw new BadRequestException(`No gates found in direction: ${direction}`);
    }

    return gate;
  }
}
