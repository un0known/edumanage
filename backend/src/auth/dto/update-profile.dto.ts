import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

// Remove spaces at both ends of the text
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateProfileDto {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(120)
  email!: string;

  // Optional. An empty text means "remove my phone number".
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Matches(/^$|^[0-9+\-\s()]{7,20}$/, { message: 'Enter a valid phone number' })
  phone?: string;

  // Needed only when the email changes
  @IsOptional()
  @IsString()
  currentPassword?: string;
}