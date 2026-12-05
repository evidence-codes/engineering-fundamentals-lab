import { Body, Controller, Get, HttpCode, Injectable, Module, Post } from '@nestjs/common';

export interface Notification {
  userId: string;
  message: string;
}

@Injectable()
export class NotificationsService {
  private readonly outbox: Notification[] = [];

  notify(userId: string, message: string): void {
    this.outbox.push({ userId, message });
  }

  sent(): Notification[] {
    return [...this.outbox];
  }
}

export interface User {
  id: string;
  name: string;
}

@Injectable()
export class UserRepository {
  private readonly users: User[] = [];

  save(user: User): User {
    this.users.push(user);
    return user;
  }

  all(): User[] {
    return [...this.users];
  }
}

@Injectable()
export class UsersService {
  private nextId = 1;

  constructor(
    private readonly repository: UserRepository,
    private readonly notifications: NotificationsService,
  ) {}

  register(name: string): User {
    const user = this.repository.save({ id: `u${this.nextId++}`, name });
    this.notifications.notify(user.id, `Welcome, ${user.name}`);
    return user;
  }

  list(): User[] {
    return this.repository.all();
  }
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  @HttpCode(201)
  create(@Body() body: { name: string }) {
    return this.users.register(body.name);
  }

  @Get()
  list() {
    return this.users.list();
  }
}

@Module({
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}

@Module({
  imports: [NotificationsModule],
  controllers: [UsersController],
  providers: [UsersService, UserRepository],
  exports: [UsersService],
})
export class UsersModule {}

@Module({
  imports: [UsersModule, NotificationsModule],
})
export class AppModule {}
