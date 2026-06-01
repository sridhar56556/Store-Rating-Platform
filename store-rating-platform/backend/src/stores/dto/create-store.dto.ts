import { IsEmail, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsEmail({}, { message: 'Please enter a valid email address' })
  email: string;

  @IsString()
  @MaxLength(400)
  address: string;

  @IsOptional()
  @IsInt({ message: 'Owner ID must be an integer' })
  owner_id?: number;
}
