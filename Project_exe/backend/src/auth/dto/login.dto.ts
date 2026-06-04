import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO for user login
 * Validates login credentials
 */
export class LoginDto {
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @IsNotEmpty({ message: 'Password is required' })
  @IsString()
  password: string;
}
