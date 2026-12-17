import {
  ArrayMinSize, ArrayUnique, IsArray, IsDateString, IsIn, IsInt, IsOptional,
  IsString, IsUUID, Length, Matches, Max, Min,
} from 'class-validator';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateBatchDto {
  @IsString()
  @Length(2, 100)
  name!: string;

  @IsUUID()
  courseId!: string;

  @IsOptional()
  @IsUUID()
  teacherId?: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @Matches(TIME, { message: 'startTime must look like 09:30' })
  startTime!: string;

  @Matches(TIME, { message: 'endTime must look like 11:00' })
  endTime!: string;

  @IsInt()
  @Min(1)
  @Max(500)
  maxStudents!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsIn(DAYS, { each: true })
  days!: string[];

  @IsOptional()
  @IsIn(['ACTIVE', 'UPCOMING', 'COMPLETED'])
  status?: 'ACTIVE' | 'UPCOMING' | 'COMPLETED';
}