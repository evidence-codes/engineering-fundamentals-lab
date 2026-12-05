import { createHash } from 'node:crypto';
import { Body, Controller, Get, Injectable, Module, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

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

export type UpdateProfileDto = Partial<User>;

export type UserResponseDto = User;

export function toUserResponse(user: User): UserResponseDto {
  return user;
}

@Injectable()
export class UsersService {
  private readonly users = new Map<number, User>();
  private nextId = 1;

  create(dto: CreateUserDto): User {
    const user = { ...dto, id: this.nextId++, role: 'member', createdAt: new Date() } as unknown as User;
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
    Object.assign(user, dto);
    return user;
  }
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.users.find(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProfileDto) {
    return this.users.updateProfile(id, dto);
  }
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class AppModule {}
