import { IsDefined, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsDefined()
  identifier: string; // Puede ser email o username

  @IsString()
  @MinLength(8)
  password: string;
}
