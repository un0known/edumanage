import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const clean = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterInstituteDto {
  @IsString()
  @Length(2, 100)
  instituteName!: string;

  @Transform(clean)
  @IsString()
  @Length(3, 40)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'instituteCode may only contain lowercase letters, numbers and single hyphens',
  })
  instituteCode!: string;

  @IsString()
  @Length(2, 100)
  ownerName!: string;

  @Transform(clean)
  @IsEmail()
  ownerEmail!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}