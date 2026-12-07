import { Type } from 'class-transformer';
import { IsArray, IsInt, IsPositive, IsString, ValidateNested } from 'class-validator';

class PaidItemDto {
  @IsInt()
  @IsPositive()
  eventId!: number;

  @IsInt()
  @IsPositive()
  quantity!: number;
}

// Solo nos interesa una parte del evento `order.paid`; whitelist quita lo demás.
export class OrderPaidDto {
  @IsString()
  orderId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaidItemDto)
  items!: PaidItemDto[];
}
