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

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @IsEmail()
  email: string;

  @IsInt()
  @Min(1)
  @Max(8)
  guests: number;

  @IsISO8601({ strict: true })
  date: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  notes?: string;
}

export class ListBookingsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minGuests?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

const REF = /^BK-\d{4}$/;

@Injectable()
export class ParseBookingRefPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const ref = value.trim().toUpperCase();
    if (!REF.test(ref)) throw new BadRequestException('booking reference must look like BK-0001');
    return ref;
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

  @Post()
  create(@Body() dto: CreateBookingDto): Booking {
    return this.bookings.create(dto);
  }

  @Get()
  list(@Query() query: ListBookingsQuery): Booking[] {
    return this.bookings.list(query.minGuests ?? 1, query.limit ?? 10);
  }

  @Get(':ref')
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
    { provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }) },
  ],
})
export class AppModule {}
