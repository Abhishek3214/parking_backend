import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CheckinTicketDto } from './dto/checkin-ticket.dto';
import { CheckoutTicketDto } from './dto/checkout-ticket.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('tickets')
@UseGuards(AuthGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post('checkin')
  async checkIn(@Body() checkinDto: CheckinTicketDto) {
    const result = await this.ticketsService.checkIn(checkinDto.ticket_uuid);
    return {
      message: result.message,
      data: {},
    };
  }

  @Post('checkout')
  async checkOut(@Body() checkoutDto: CheckoutTicketDto) {
    const result = await this.ticketsService.checkOut(checkoutDto.ticket_uuid);
    return {
      message: result.message,
      data: {},
    };
  }
}
