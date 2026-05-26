import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { SeatsService } from './seats.service';
import { BookSeatDto } from './dto/book-seat.dto';
import { AuthGuard } from '../auth/auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('seats')
@UseGuards(AuthGuard)
export class SeatsController {
  constructor(private readonly seatsService: SeatsService) {}

  @Get('available')
  async getAvailableSeats(
    @Query('eventId') eventId: string,
    @Query('direction') direction: string,
  ) {
    return this.seatsService.getAvailableSeats(eventId, direction);
  }

  @Post('book')
  async bookSeat(
    @GetUser('userId') userId: string,
    @Body() bookSeatDto: BookSeatDto,
  ) {
    return this.seatsService.bookSeat(userId, bookSeatDto.eventId, bookSeatDto.seatId);
  }
}
