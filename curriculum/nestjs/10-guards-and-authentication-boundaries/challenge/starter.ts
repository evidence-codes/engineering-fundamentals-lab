import {
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Req,
  SetMetadata,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export interface Principal {
  userId: string;
  name: string;
}

export interface Session extends Principal {
  expiresAt: number;
}

export type AuthedRequest = Request & { principal: Principal };

/** Sessions by token. Tests replace this provider with their own sessions. */
@Injectable()
export class SessionStore {
  private readonly sessions = new Map<string, Session>([
    ['tok-ada', { userId: 'ada', name: 'Ada', expiresAt: Date.parse('2100-01-01') }],
    ['tok-old', { userId: 'grace', name: 'Grace', expiresAt: Date.parse('2000-01-01') }],
  ]);

  find(token: string): Session | undefined {
    return this.sessions.get(token);
  }
}

@Injectable()
export class Clock {
  now(): number {
    return Date.now();
  }
}

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionStore,
    private readonly clock: Clock,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Allow routes marked @Public() on the handler or its controller.
    // 2. Read "Authorization: Bearer <token>" and look the session up.
    // 3. Reject missing, malformed, unknown and expired tokens with 401 and "WWW-Authenticate: Bearer".
    // 4. Attach { userId, name } to the request as `principal`.
    return true;
  }
}

export interface Note {
  id: number;
  owner: string;
  text: string;
}

@Injectable()
export class NotesService {
  private readonly notes: Note[] = [
    { id: 1, owner: 'ada', text: 'Check the engine tables' },
    { id: 2, owner: 'grace', text: 'Find the moth' },
    { id: 3, owner: 'ada', text: 'Write to Babbage' },
  ];

  count(): number {
    return this.notes.length;
  }

  forOwner(owner: string): Note[] {
    return this.notes.filter(note => note.owner === owner);
  }

  findOwned(owner: string, id: number): Note | undefined {
    return this.notes.find(note => note.owner === owner && note.id === id);
  }
}

@Public()
@Controller('health')
export class HealthController {
  @Get()
  health() {
    return { status: 'ok' };
  }
}

@Controller()
export class AccountController {
  @Get('me')
  me(@Req() req: AuthedRequest): Principal {
    return req.principal;
  }
}

@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Public()
  @Get('count')
  count() {
    return { count: this.notes.count() };
  }

  @Get()
  list(@Req() req: AuthedRequest) {
    return this.notes.forOwner(req.principal.userId);
  }

  @Get(':id')
  one(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    const note = this.notes.findOwned(req.principal.userId, id);
    if (!note) throw new NotFoundException();
    return note;
  }
}

@Module({
  controllers: [HealthController, AccountController, NotesController],
  // Register AuthGuard so that it protects every route.
  providers: [SessionStore, Clock, NotesService],
})
export class AppModule {}
