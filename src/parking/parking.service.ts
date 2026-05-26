import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ParkingService {
  constructor(private readonly prisma: PrismaService) {}

  async saveParkingLocation(userId: string, latitude: number, longitude: number, parkingNote?: string) {
    return this.prisma.parking.upsert({
      where: { user_id: userId },
      update: {
        latitude,
        longitude,
        parking_note: parkingNote,
        saved_at: new Date(),
      },
      create: {
        user_id: userId,
        latitude,
        longitude,
        parking_note: parkingNote,
      },
    });
  }

  async getParkingLocation(userId: string) {
    const location = await this.prisma.parking.findUnique({
      where: { user_id: userId },
    });

    if (!location) {
      throw new NotFoundException(`No saved parking location found for user ${userId}`);
    }

    return location;
  }
}
