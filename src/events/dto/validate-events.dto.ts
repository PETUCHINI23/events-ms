import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';

export class ValidateEventItemDto {
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  eventId!: number;

  @IsInt()
  @IsPositive()
  @Type(() => Number)
  quantity!: number;
}

export class ValidateEventsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ValidateEventItemDto)
  items!: ValidateEventItemDto[];
}
