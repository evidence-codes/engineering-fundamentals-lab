import { createHash } from 'node:crypto';
import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

export interface User {
  id: number;
  email: string;
  displayName: string;
  passwordHash: string;
  role: 'member' | 'admin';
  createdAt: Date;
}

export class UserNotFoundError extends Error {}

export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

export class CreateUserDto {
  email: string;
  displayName: string;
  password: string;
}

export class UpdateProfileDto {
  displayName?: string;
}

export class UserResponseDto {
  id: number;
  email: string;
  displayName: string;
  role: 'member' | 'admin';
  createdAt: string;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class UsersService {
  private readonly users = new Map<number, User>();
  private nextId = 1;

  create(dto: CreateUserDto): User {
    const user: User = {
      id: this.nextId++,
      email: dto.email,
      displayName: dto.displayName,
      passwordHash: hashPassword(dto.password),
      role: 'member',
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  find(id: number): User {
    const user = this.users.get(id);
    if (!user) throw new UserNotFoundError(`user ${id} not found`);
    return user;
  }

  updateProfile(id: number, dto: UpdateProfileDto): User {
    const user = this.find(id);
    if (dto.displayName !== undefined) user.displayName = dto.displayName;
    return user;
  }
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto): UserResponseDto {
    return toUserResponse(this.users.create(dto));
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number): UserResponseDto {
    return toUserResponse(this.run(() => this.users.find(id)));
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProfileDto): UserResponseDto {
    return toUserResponse(this.run(() => this.users.updateProfile(id, dto)));
  }

  private run(operation: () => User): User {
    try {
      return operation();
    } catch (error) {
      if (error instanceof UserNotFoundError) throw new NotFoundException(error.message);
      throw error;
    }
  }
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class AppModule {}
