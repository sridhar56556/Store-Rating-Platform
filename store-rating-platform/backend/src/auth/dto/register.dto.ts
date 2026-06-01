import { IsEmail, IsString, MaxLength, MinLength, Matches } from 'class-validator';

     export class RegisterDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

       @IsEmail({}, { message: 'Please enter a valid email address' })
       email: string;

       @IsString()
       @MinLength(8)
       @MaxLength(16)
       @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/, {
         message: 'Password must be between 8 and 16 characters and contain at least one uppercase letter and one special character (!@#$%^&*)',
       })
       password: string;

       @IsString()
       @MaxLength(400)
       address: string;
     }
