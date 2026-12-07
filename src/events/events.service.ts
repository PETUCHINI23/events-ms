import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma, Event } from 'src/generated/prisma/client';
import {
  CreateEventDto,
  EventPaginationDto,
  OrderPaidDto,
  UpdateEventDto,
  ValidateEventsDto,
} from './dto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger('EventsService');

  constructor(private prisma: PrismaService) {}

  /** Agrega el campo calculado ticketsAvailable a cada evento */
  private withAvailability(event: Event) {
    return {
      ...event,
      ticketsAvailable: Math.max(event.capacity - event.ticketsSold, 0),
    };
  }

  async create(createEventDto: CreateEventDto) {
    try {
      const event = await this.prisma.event.create({ data: createEventDto });
      return this.withAvailability(event);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new RpcException({
          status: HttpStatus.BAD_REQUEST,
          message: `An event with title "${createEventDto.title}" already exists`,
        });
      }
      throw error;
    }
  }

  async findAll(eventPaginationDto: EventPaginationDto) {
    const { page, limit, category, search, upcoming } = eventPaginationDto;

    const where: Prisma.EventWhereInput = {
      available: true,
      ...(category && { category }),
      ...(upcoming && { date: { gte: new Date() } }),
      ...(search && {
        OR: [
          { title: { contains: search } },
          { venue: { contains: search } },
          { city: { contains: search } },
        ],
      }),
    };

    const total = await this.prisma.event.count({ where });
    const events = await this.prisma.event.findMany({
      where,
      orderBy: { date: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: events.map((event) => this.withAvailability(event)),
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const event = await this.prisma.event.findFirst({
      where: { id, available: true },
    });
    if (!event) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Event with id ${id} not found`,
      });
    }
    return this.withAvailability(event);
  }

  async update(id: number, updateEventDto: UpdateEventDto) {
    const { id: _id, ...data } = updateEventDto;
    const current = await this.findOne(id);

    if (data.capacity !== undefined && data.capacity < current.ticketsSold) {
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: `Capacity cannot be lower than tickets already sold (${current.ticketsSold})`,
      });
    }

    const event = await this.prisma.event.update({ where: { id }, data });
    return this.withAvailability(event);
  }

  async remove(id: number) {
    await this.findOne(id);
    // soft delete: las órdenes viejas siguen apuntando a este id
    const event = await this.prisma.event.update({
      where: { id },
      data: { available: false },
    });
    return {
      status: HttpStatus.OK,
      message: 'Event deleted successfully',
      event: this.withAvailability(event),
    };
  }

  /**
   * Lo llama orders-ms antes de crear una orden.
   * Revisa que cada evento exista, esté activo, no haya pasado
   * y que queden boletos suficientes.
   */
  async validateEvents({ items }: ValidateEventsDto) {
    // Si el mismo evento viene dos veces, sumamos cantidades
    const requested = new Map<number, number>();
    for (const item of items) {
      requested.set(
        item.eventId,
        (requested.get(item.eventId) ?? 0) + item.quantity,
      );
    }

    const ids = [...requested.keys()];
    const events = await this.prisma.event.findMany({
      where: { id: { in: ids }, available: true },
    });

    const foundIds = new Set(events.map((event) => event.id));
    const missingIds = ids.filter((id) => !foundIds.has(id));
    if (missingIds.length > 0) {
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: `Events not found: ${missingIds.join(', ')}`,
      });
    }

    const now = new Date();
    for (const event of events) {
      if (event.date < now) {
        throw new RpcException({
          status: HttpStatus.BAD_REQUEST,
          message: `Event "${event.title}" already took place`,
        });
      }
      const available = event.capacity - event.ticketsSold;
      const wanted = requested.get(event.id)!;
      if (wanted > available) {
        throw new RpcException({
          status: HttpStatus.BAD_REQUEST,
          message: `Only ${available} tickets left for "${event.title}"`,
        });
      }
    }

    return events.map((event) => this.withAvailability(event));
  }

  /** Evento order.paid (emitido por orders-ms): suma boletos vendidos */
  async registerSoldTickets({ orderId, items }: OrderPaidDto) {
    await this.prisma.$transaction(
      items.map((item) =>
        this.prisma.event.update({
          where: { id: item.eventId },
          data: { ticketsSold: { increment: item.quantity } },
        }),
      ),
    );
    this.logger.log(`Tickets registered for paid order ${orderId}`);
  }
}
