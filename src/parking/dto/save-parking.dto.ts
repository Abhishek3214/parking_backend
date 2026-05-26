import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class SaveParkingDto {
  @IsNumber()
  @IsNotEmpty({ message: 'Latitude is required' })
  latitude: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Longitude is required' })
  longitude: number;

  @IsString()
  @IsOptional()
  parking_note?: string;
}
