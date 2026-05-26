import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding started...');

  // ---------------------------------------------------
  // 1. CREATE EVENT
  // ---------------------------------------------------

  const event = await prisma.event.create({
    data: {
      name: 'India vs Australia',
      stadium_name: 'Narendra Modi Stadium',
      event_date: new Date('2026-06-15T18:00:00.000Z'),
    },
  });

  console.log('✅ Event created');

  // ---------------------------------------------------
  // 2. CREATE GATES
  // ---------------------------------------------------

  const gatesData = [
    {
      gate_name: 'EG1',
      direction: 'east',
      max_capacity: 200,
      current_traffic: 0,
    },
    {
      gate_name: 'EG2',
      direction: 'east',
      max_capacity: 200,
      current_traffic: 0,
    },
    {
      gate_name: 'WG1',
      direction: 'west',
      max_capacity: 200,
      current_traffic: 0,
    },
    {
      gate_name: 'NG1',
      direction: 'north',
      max_capacity: 200,
      current_traffic: 0,
    },
    {
      gate_name: 'SG1',
      direction: 'south',
      max_capacity: 200,
      current_traffic: 0,
    },
  ];

  const gates: any[] = [];

  for (const gate of gatesData) {
    const createdGate = await prisma.gate.create({
      data: gate,
    });

    gates.push(createdGate);
  }

  console.log('✅ Gates created');

  // ---------------------------------------------------
  // 3. CREATE SEATS
  // ---------------------------------------------------

  const rows = ['A', 'B', 'C', 'D'];
  const totalColumns = 10;

  for (const gate of gates) {
    const seats: any[] = [];

    for (const row of rows) {
      for (let col = 1; col <= totalColumns; col++) {
        seats.push({
          seat_code: `${gate.gate_name}-${row}${col}`,
          direction: gate.direction,
          gate_id: gate.id,
          event_id: event.id,
          is_booked: false,
        });
      }
    }

    await prisma.seat.createMany({
      data: seats,
    });

    console.log(`✅ Seats created for ${gate.gate_name}`);
  }

  // ---------------------------------------------------
  // 4. CREATE DUMMY USERS
  // ---------------------------------------------------

  const users = [
    {
      user_id: 'user_1',
      name: 'Harsh',
    },
    {
      user_id: 'user_2',
      name: 'Rahul',
    },
    {
      user_id: 'user_3',
      name: 'Aman',
    },
  ];

  console.log('✅ Dummy users prepared');

  // ---------------------------------------------------
  // 5. CREATE SAMPLE TICKETS
  // ---------------------------------------------------

  const availableSeats = await prisma.seat.findMany({
    take: users.length,
  });

  for (let i = 0; i < users.length; i++) {
    const seat = availableSeats[i];

    await prisma.ticket.create({
      data: {
        ticket_uuid: randomUUID(),
        user_id: users[i].user_id,
        seat_id: seat.id,
        gate_id: seat.gate_id,
        event_id: event.id,
        qr_code: JSON.stringify({
          ticket_uuid: randomUUID(),
          user_id: users[i].user_id,
          event_id: event.id,
          seat_id: seat.id,
          gate_id: seat.gate_id,
        }),
        status: 'booked',
      },
    });

    await prisma.seat.update({
      where: {
        id: seat.id,
      },
      data: {
        is_booked: true,
      },
    });
  }

  console.log('✅ Tickets created');

  // ---------------------------------------------------
  // 6. CREATE PARKING DATA
  // ---------------------------------------------------

  for (const user of users) {
    await prisma.parking.create({
      data: {
        user_id: user.user_id,
        latitude: 23.0225,
        longitude: 72.5714,
        parking_note: 'Parking Zone A',
      },
    });
  }

  console.log('✅ Parking data created');

  console.log('🎉 Seeding completed successfully');
}

main()
  .catch((error) => {
    console.error('❌ Seed error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
