import 'reflect-metadata';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  ValidationPipe,
  type PipeTransform,
} from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export interface Booking {
  ref: string;
  name: string;
  email: string;
  guests: number;
  date: string;
  notes?: string;
}

/** Add validation decorators to every property. */
export class CreateBookingDto {
  name: string;

  email: string;

  guests: number;

  date: string;

  notes?: string;
}

/** Query values arrive as strings: convert and validate them. */
export class ListBookingsQuery {
  minGuests?: number;

  limit?: number;
}

const REF = /^BK-\d{4}$/;

@Injectable()
export class ParseBookingRefPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    // Normalise to upper case and reject anything that is not BK- followed by four digits.
    return value;
  }
}

@Injectable()
export class BookingsService {
  private readonly bookings: Booking[] = [];

  create(dto: CreateBookingDto): Booking {
    const booking: Booking = { ref: `BK-${String(this.bookings.length + 1).padStart(4, '0')}`, ...dto };
    this.bookings.push(booking);
    return booking;
  }

  list(minGuests: number, limit: number): Booking[] {
    return this.bookings.filter((booking) => booking.guests >= minGuests).slice(0, limit);
  }

  find(ref: string): Booking | undefined {
    return this.bookings.find((booking) => booking.ref === ref);
  }
}

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  create(@Body() dto: CreateBookingDto): Booking {
    return this.bookings.create(dto);
  }

  list(@Query() query: ListBookingsQuery): Booking[] {
    return this.bookings.list(query.minGuests ?? 1, query.limit ?? 10);
  }

  find(@Param('ref', ParseBookingRefPipe) ref: string): Booking {
    const booking = this.bookings.find(ref);
    if (!booking) throw new NotFoundException(`booking ${ref} not found`);
    return booking;
  }
}

@Module({
  controllers: [BookingsController],
  providers: [
    BookingsService,
  ],
})
export class AppModule {}
