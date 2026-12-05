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

@Controller('products')
export class CatalogueController {
  constructor(private readonly catalogue: CatalogueService) {}

  @Get()
  findAll() {
    return this.catalogue.findAll();
  }

  @Get('count')
  count() {
    return { count: this.catalogue.findAll().length };
  }
}

@Module({ controllers: [CatalogueController], providers: [CatalogueService] })
export class AppModule {}
