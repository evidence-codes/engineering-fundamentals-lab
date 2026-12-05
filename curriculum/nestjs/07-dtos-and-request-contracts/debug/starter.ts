import { BadRequestException, Body, Controller, Get, Headers, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

export interface Task {
  id: number;
  title: string;
  ownerId: string;
  dueDate: Date;
  done: boolean;
  internalNotes: string;
}

export class InvalidTaskError extends Error {}
export class TaskNotFoundError extends Error {}

export class CreateTaskDto {
  title: string;
  dueDate: Date;
}

export class UpdateTaskDto {
  title?: string;
  done?: boolean;
}

export class TaskResponseDto {
  id: number;
  title: string;
  ownerId: string;
  dueDate: string;
  done: boolean;
}

export function toTaskResponse(task: Task): TaskResponseDto {
  return {
    id: task.id,
    title: task.title,
    ownerId: task.ownerId,
    dueDate: task.dueDate.toISOString(),
    done: task.done,
  };
}

@Injectable()
export class TasksService {
  private readonly tasks = new Map<number, Task>([
    [1, { id: 1, title: 'Write report', ownerId: 'ada', dueDate: new Date('2030-01-01T00:00:00.000Z'), done: false, internalNotes: 'escalate if late' }],
  ]);
  private nextId = 2;

  create(ownerId: string, dto: CreateTaskDto): Task {
    if (dto.dueDate.getTime() <= Date.now()) throw new InvalidTaskError('dueDate must be in the future');
    const task: Task = { id: this.nextId++, title: dto.title, ownerId, dueDate: dto.dueDate, done: false, internalNotes: '' };
    this.tasks.set(task.id, task);
    return task;
  }

  find(id: number): Task {
    const task = this.tasks.get(id);
    if (!task) throw new TaskNotFoundError(`task ${id} not found`);
    return task;
  }

  update(id: number, dto: UpdateTaskDto): Task {
    const task = this.find(id);
    Object.assign(task, dto);
    return task;
  }
}

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Post()
  create(@Headers('x-user-id') userId: string, @Body() dto: CreateTaskDto) {
    return this.run(() => this.tasks.create(userId, dto));
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.run(() => this.tasks.find(id));
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto) {
    return this.run(() => this.tasks.update(id, dto));
  }

  private run(operation: () => Task): Task {
    try {
      return operation();
    } catch (error) {
      if (error instanceof InvalidTaskError) throw new BadRequestException(error.message);
      if (error instanceof TaskNotFoundError) throw new NotFoundException(error.message);
      throw error;
    }
  }
}

@Module({ controllers: [TasksController], providers: [TasksService] })
export class AppModule {}
