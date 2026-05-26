import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class SeatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailableSeats(eventId: string, direction: string) {
    if (!eventId) {
      throw new BadRequestException('Event ID is required');
    }
    if (!direction) {
      throw new BadRequestException('Direction is required');
    }

    const validDirections = ['east', 'west', 'north', 'south'];
    const formattedDirection = direction.toLowerCase();

    if (!validDirections.includes(formattedDirection)) {
      throw new BadRequestException(`Invalid direction. Must be one of: ${validDirections.join(', ')}`);
    }

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException(`Event with ID ${eventId} not found`);
    }

    return this.prisma.seat.findMany({
      where: {
        event_id: eventId,
        direction: formattedDirection,
        is_booked: false,
      },
      include: {
        gate: true,
      },
    });
  }

  async bookSeat(userId: string, eventId: string, seatId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException(`Event with ID ${eventId} not found`);
    }

    const seat = await this.prisma.seat.findUnique({
      where: { id: seatId },
      include: { gate: true },
    });
    if (!seat) {
      throw new NotFoundException(`Seat with ID ${seatId} not found`);
    }
    if (seat.event_id !== eventId) {
      throw new BadRequestException(`Seat ${seatId} does not belong to Event ${eventId}`);
    }
    if (seat.is_booked) {
      throw new BadRequestException(`Seat ${seat.seat_code} is already booked`);
    }

    const direction = seat.direction;
    
    const gates = await this.prisma.gate.findMany({
      where: { direction },
      orderBy: { current_traffic: 'asc' },
    });

    if (gates.length === 0) {
      throw new BadRequestException(`No gates found in direction: ${direction}`);
    }

    let allocatedGate = gates.find(g => g.current_traffic < g.max_capacity);

    if (!allocatedGate) {
      allocatedGate = gates[0];
      if (allocatedGate.current_traffic >= allocatedGate.max_capacity) {
        throw new BadRequestException(`All gates in direction ${direction} have exceeded their maximum traffic capacity of ${allocatedGate.max_capacity}`);
      }
    }

    const ticketUuid = crypto.randomUUID();
    const qrContains = {
      ticket_uuid: ticketUuid,
      user_id: userId,
      event_id: eventId,
      seat_id: seatId,
      gate_id: allocatedGate.id,
    };
    const qrCodeString = JSON.stringify(qrContains);

    return this.prisma.$transaction(async (tx) => {
      const doubleCheckSeat = await tx.seat.findUnique({
        where: { id: seatId },
      });
      if (doubleCheckSeat?.is_booked) {
        throw new BadRequestException(`Seat ${seat.seat_code} was just booked by another user`);
      }

      await tx.seat.update({
        where: { id: seatId },
        data: { is_booked: true },
      });

      await tx.gate.update({
        where: { id: allocatedGate.id },
        data: { current_traffic: { increment: 1 } },
      });

      const ticket = await tx.ticket.create({
        data: {
          ticket_uuid: ticketUuid,
          user_id: userId,
          seat_id: seatId,
          gate_id: allocatedGate.id,
          event_id: eventId,
          qr_code: qrCodeString,
          status: 'booked',
        },
        include: {
          seat: true,
          gate: true,
          event: true,
        },
      });

      return ticket;
    });
  }
}
