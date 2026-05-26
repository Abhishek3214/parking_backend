import { IsNotEmpty, IsString } from 'class-validator';

export class CheckoutTicketDto {
  @IsString()
  @IsNotEmpty({ message: 'Ticket UUID is required' })
  ticket_uuid: string;
}
