import { IsNotEmpty, IsString } from 'class-validator';

export class BookSeatDto {
  @IsString()
  @IsNotEmpty({ message: 'Event ID is required' })
  eventId: string;

  @IsString()
  @IsNotEmpty({ message: 'Seat ID is required' })
  seatId: string;
}
