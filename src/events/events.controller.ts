import { Controller, ParseIntPipe } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { EventsService } from './events.service';
import {
  CreateEventDto,
  EventPaginationDto,
  OrderPaidDto,
  UpdateEventDto,
  ValidateEventsDto,
} from './dto';

@Controller()
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @MessagePattern({ cmd: 'createEvent' })
  create(@Payload() createEventDto: CreateEventDto) {
    return this.eventsService.create(createEventDto);
  }

  @MessagePattern({ cmd: 'findAllEvents' })
  findAll(@Payload() eventPaginationDto: EventPaginationDto) {
    return this.eventsService.findAll(eventPaginationDto);
  }

  @MessagePattern({ cmd: 'findOneEvent' })
  findOne(@Payload('id', ParseIntPipe) id: number) {
    return this.eventsService.findOne(id);
  }

  @MessagePattern({ cmd: 'updateEvent' })
  update(@Payload() updateEventDto: UpdateEventDto) {
    return this.eventsService.update(updateEventDto.id, updateEventDto);
  }

  @MessagePattern({ cmd: 'deleteEvent' })
  remove(@Payload('id', ParseIntPipe) id: number) {
    return this.eventsService.remove(id);
  }

  @MessagePattern({ cmd: 'validateEvents' })
  validateEvents(@Payload() validateEventsDto: ValidateEventsDto) {
    return this.eventsService.validateEvents(validateEventsDto);
  }

  // Evento emitido por orders-ms cuando Stripe confirma el pago
  @EventPattern('order.paid')
  orderPaid(@Payload() orderPaidDto: OrderPaidDto) {
    return this.eventsService.registerSoldTickets(orderPaidDto);
  }
}
