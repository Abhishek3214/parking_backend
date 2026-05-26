import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ParkingService } from './parking.service';
import { SaveParkingDto } from './dto/save-parking.dto';
import { AuthGuard } from '../auth/auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('parking')
@UseGuards(AuthGuard)
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Post('save')
  async saveParking(
    @GetUser('userId') userId: string,
    @Body() saveParkingDto: SaveParkingDto,
  ) {
    return this.parkingService.saveParkingLocation(
      userId,
      saveParkingDto.latitude,
      saveParkingDto.longitude,
      saveParkingDto.parking_note,
    );
  }

  @Get('my-location')
  async getMyLocation(
    @GetUser('userId') userId: string,
    @Query('user_id') queryUserId?: string,
  ) {
    const targetUserId = queryUserId || userId;
    return this.parkingService.getParkingLocation(targetUserId);
  }
}
