import { IsString, MaxLength, MinLength, Matches } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @MinLength(1, { message: 'Old password is required' })
  oldPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(16)
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/, {
    message: 'New password must be between 8 and 16 characters and contain at least one uppercase letter and one special character (!@#$%^&*)',
  })
  newPassword: string;
}
