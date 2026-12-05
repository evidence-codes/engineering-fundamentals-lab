import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';

export interface Book {
  id: number;
  title: string;
  author: string;
}

@Injectable()
export class BooksService {
  private books: Book[] = [
    { id: 1, title: 'Structure and Interpretation of Computer Programs', author: 'Abelson' },
    { id: 2, title: 'The Pragmatic Programmer', author: 'Hunt' },
    { id: 3, title: 'Programming Pearls', author: 'Bentley' },
  ];
  private nextId = 4;

  list(author: string | undefined, limit: number): Book[] {
    const matching = author ? this.books.filter((book) => book.author === author) : this.books;
    return matching.slice(0, limit);
  }

  count(): number {
    return this.books.length;
  }

  find(id: number): Book {
    const book = this.books.find((candidate) => candidate.id === id);
    if (!book) throw new NotFoundException(`book ${id} not found`);
    return book;
  }

  create(title: string, author: string): Book {
    const book = { id: this.nextId++, title, author };
    this.books.push(book);
    return book;
  }

  remove(id: number): void {
    this.find(id);
    this.books = this.books.filter((book) => book.id !== id);
  }
}

@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get()
  list(
    @Query('author') author: string | undefined,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.books.list(author, limit);
  }

  @Get('count')
  count() {
    return { count: this.books.count() };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.books.find(id);
  }

  @Post()
  create(@Body() body: { title: string; author: string }) {
    return this.books.create(body.title, body.author);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.books.remove(id);
  }
}

@Module({ controllers: [BooksController], providers: [BooksService] })
export class AppModule {}
