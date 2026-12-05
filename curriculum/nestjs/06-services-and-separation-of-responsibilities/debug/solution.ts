import { BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Post, Query } from '@nestjs/common';

export class InvalidNoteError extends Error {}

export interface Note {
  id: number;
  title: string;
  body: string;
}

@Injectable()
export class NotesService {
  private notes: Note[] = [];
  private nextId = 1;

  create(title: string, body: string): Note {
    const trimmed = title.trim();
    if (!trimmed) throw new InvalidNoteError('title is required');
    const note = { id: this.nextId++, title: trimmed, body };
    this.notes.push(note);
    return note;
  }

  list(sort?: 'title'): Note[] {
    const copy = [...this.notes];
    if (sort === 'title') copy.sort((a, b) => a.title.localeCompare(b.title));
    return copy;
  }

  latest(): Note | undefined {
    return this.notes[this.notes.length - 1];
  }
}

@Injectable()
export class ImportService {
  constructor(private readonly notes: NotesService) {}

  importLines(text: string): { imported: number; rejected: number } {
    let imported = 0;
    let rejected = 0;
    for (const line of text.split('\n')) {
      const [title = '', body = ''] = line.split('|');
      try {
        this.notes.create(title, body);
        imported += 1;
      } catch (error) {
        if (!(error instanceof InvalidNoteError)) throw error;
        rejected += 1;
      }
    }
    return { imported, rejected };
  }
}

@Controller('notes')
export class NotesController {
  constructor(
    private readonly notes: NotesService,
    private readonly importer: ImportService,
  ) {}

  @Post()
  create(@Body() body: { title?: string; body?: string }) {
    try {
      return this.notes.create(body.title ?? '', body.body ?? '');
    } catch (error) {
      if (error instanceof InvalidNoteError) throw new BadRequestException(error.message);
      throw error;
    }
  }

  @Get()
  list(@Query('sort') sort?: string) {
    return this.notes.list(sort === 'title' ? 'title' : undefined);
  }

  @Get('latest')
  latest() {
    const note = this.notes.latest();
    if (!note) throw new NotFoundException('there are no notes yet');
    return note;
  }

  @Post('import')
  import(@Body() body: { text?: string }) {
    return this.importer.importLines(body.text ?? '');
  }
}

@Module({ controllers: [NotesController], providers: [NotesService, ImportService] })
export class AppModule {}
