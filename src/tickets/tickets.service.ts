import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async checkIn(ticketUuid: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { ticket_uuid: ticketUuid },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with UUID ${ticketUuid} not found`);
    }

    if (ticket.status === 'checkin') {
      throw new BadRequestException('Ticket is already checked in');
    }

    if (ticket.status === 'checkout') {
      throw new BadRequestException('Ticket has already been checked out');
    }

    await this.prisma.ticket.update({
      where: { ticket_uuid: ticketUuid },
      data: { status: 'checkin' },
    });

    return {
      success: true,
      message: 'User checked in successfully',
    };
  }

  async checkOut(ticketUuid: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { ticket_uuid: ticketUuid },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with UUID ${ticketUuid} not found`);
    }

    if (ticket.status === 'checkout') {
      throw new BadRequestException('Ticket has already been checked out');
    }

    if (ticket.status !== 'checkin') {
      throw new BadRequestException('User must be checked-in to check-out');
    }

    return this.prisma.$transaction(async (tx) => {
      // Double check status inside transaction
      const doubleCheck = await tx.ticket.findUnique({
        where: { ticket_uuid: ticketUuid },
      });
      if (doubleCheck?.status === 'checkout') {
        throw new BadRequestException('Ticket has already been checked out');
      }

      await tx.ticket.update({
        where: { ticket_uuid: ticketUuid },
        data: { status: 'checkout' },
      });

      await tx.gate.update({
        where: { id: ticket.gate_id },
        data: { current_traffic: { decrement: 1 } },
      });

      return {
        success: true,
        message: 'User checked out successfully',
      };
    });
  }
}
