import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dto';
import { EventCategoryList } from '../enum/event-category.enum';
import type { EventCategory } from '../enum/event-category.enum';

export class EventPaginationDto extends PaginationDto {
  @IsOptional()
  @IsIn(EventCategoryList)
  category?: EventCategory;

  // Busca en título, recinto y ciudad
  @IsOptional()
  @IsString()
  search?: string;

  // true (default): solo eventos que aún no ocurren
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  upcoming?: boolean = true;
}
