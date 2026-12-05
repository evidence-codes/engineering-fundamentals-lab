import {
  Controller,
  DefaultValuePipe,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';

export interface Item {
  id: number;
  name: string;
}

@Injectable()
export class ItemsService {
  private readonly items: Item[] = [
    { id: 1, name: 'keyboard' },
    { id: 2, name: 'mouse' },
    { id: 3, name: 'monitor' },
    { id: 4, name: 'key light' },
  ];

  search(q: string): Item[] {
    return this.items.filter((item) => item.name.includes(q));
  }

  page(page: number, size: number): Item[] {
    const start = (page - 1) * size;
    return this.items.slice(start, start + size);
  }

  find(id: number): Item {
    const item = this.items.find((candidate) => candidate.id === id);
    if (!item) throw new NotFoundException(`item ${id} not found`);
    return item;
  }
}

@Controller('items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @Get()
  list(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('size', new DefaultValuePipe(2), ParseIntPipe) size: number,
  ) {
    return { items: this.items.page(page, size), page, nextPage: page + 1 };
  }

  @Get('search')
  search(@Query('q') q: string) {
    return this.items.search(q ?? '');
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.items.find(id);
  }
}

@Module({ controllers: [ItemsController], providers: [ItemsService] })
export class AppModule {}
