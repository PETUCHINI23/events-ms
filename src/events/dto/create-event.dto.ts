import { Type } from 'class-transformer';
import {
  IsDate,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinDate,
  MinLength,
} from 'class-validator';
import { EventCategoryList } from '../enum/event-category.enum';
import type { EventCategory } from '../enum/event-category.enum';

export class CreateEventDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  public title!: string;

  @IsString()
  @MinLength(10)
  public description!: string;

  @IsIn(EventCategoryList, {
    message: `Valid categories are ${EventCategoryList.join(', ')}`,
  })
  @IsOptional()
  public category?: EventCategory;

  @IsString()
  @MinLength(2)
  public venue!: string;

  @IsString()
  @MinLength(2)
  public city!: string;

  @Type(() => Date)
  @IsDate()
  @MinDate(() => new Date(), { message: 'The event date must be in the future' })
  public date!: Date;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  public price!: number;

  @IsInt()
  @IsPositive()
  @Type(() => Number)
  public capacity!: number;

  @IsOptional()
  @IsUrl()
  public imageUrl?: string;
}
