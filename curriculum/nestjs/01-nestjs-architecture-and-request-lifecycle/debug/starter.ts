import { Controller, Get, Injectable, Module } from '@nestjs/common';

export interface Product {
  id: number;
  name: string;
}

@Injectable()
export class CatalogueService {
  private readonly products: Product[] = [
    { id: 1, name: 'Keyboard' },
    { id: 2, name: 'Mouse' },
  ];

  findAll(): Product[] {
    return this.products;
  }
}

type Catalogue = CatalogueService;

@Controller('product')
export class CatalogueController {
  constructor(private readonly catalogue: Catalogue) {}

  @Get()
  findAll() {
    return this.catalogue.findAll();
  }

  @Get('count')
  count() {
    return { count: this.catalogue.findAll().length };
  }
}

@Module({ controllers: [CatalogueController] })
export class AppModule {}
