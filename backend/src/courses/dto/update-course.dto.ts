import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsString, Length, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';

const defined = (_: unknown, value: unknown) => value !== undefined;

export class UpdateCourseDto {
  @ValidateIf(defined)
  @IsString()
  @Length(2, 100)
  name?: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @ValidateIf(defined)
  @IsString()
  @Length(2, 20)
  code?: string;

  @ValidateIf(defined)
  @IsString()
  @Length(1, 50)
  duration?: string;

  @ValidateIf(defined)
  @IsInt()
  @Min(0)
  @Max(10000000)
  fees?: number;

  @ValidateIf(defined)
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ValidateIf(defined)
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'color must be a hex colour like #4f46e5' })
  color?: string;

  @ValidateIf(defined)
  @IsIn(['ACTIVE', 'INACTIVE'])
  status?: 'ACTIVE' | 'INACTIVE';
}