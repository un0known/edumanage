import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength, IsBoolean, IsOptional } from 'class-validator';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password!: string;

  @IsOptional()
  @IsBoolean()
  remember?: boolean;
}