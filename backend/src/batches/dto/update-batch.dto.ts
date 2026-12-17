import {
  ArrayMinSize, ArrayUnique, IsArray, IsDateString, IsIn, IsInt, IsString,
  IsUUID, Length, Matches, Max, Min, ValidateIf,
} from 'class-validator';
import { DAYS, TIME } from './create-batch.dto.js';

const defined = (_: unknown, value: unknown) => value !== undefined;

export class UpdateBatchDto {
  @ValidateIf(defined) @IsString() @Length(2, 100)
  name?: string;

  @ValidateIf(defined) @IsUUID()
  courseId?: string;

  // null removes the teacher
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsUUID()
  teacherId?: string | null;

  @ValidateIf(defined) @IsDateString()
  startDate?: string;

  @ValidateIf(defined) @IsDateString()
  endDate?: string;

  @ValidateIf(defined) @Matches(TIME, { message: 'startTime must look like 09:30' })
  startTime?: string;

  @ValidateIf(defined) @Matches(TIME, { message: 'endTime must look like 11:00' })
  endTime?: string;

  @ValidateIf(defined) @IsInt() @Min(1) @Max(500)
  maxStudents?: number;

  @ValidateIf(defined) @IsArray() @ArrayMinSize(1) @ArrayUnique() @IsIn(DAYS, { each: true })
  days?: string[];

  @ValidateIf(defined) @IsIn(['ACTIVE', 'UPCOMING', 'COMPLETED'])
  status?: 'ACTIVE' | 'UPCOMING' | 'COMPLETED';
}