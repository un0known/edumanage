import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

// Remove spaces at both ends of the text
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateInstituteDto {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  // Optional. An empty text means "remove it".
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Matches(/^$|^[0-9+\-\s()]{7,20}$/, { message: 'Enter a valid phone number' })
  phone?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(300)
  address?: string;

  // Optional. null means "remove it".
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear())
  establishedYear?: number | null;
}