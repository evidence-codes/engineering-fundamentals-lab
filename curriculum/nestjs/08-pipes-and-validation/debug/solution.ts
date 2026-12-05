import 'reflect-metadata';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  ValidationPipe,
  type PipeTransform,
} from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export interface Article {
  slug: string;
  title: string;
  summary?: string;
}

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  summary?: string;
}

export class ListArticlesQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number;
}

@Injectable()
export class ParseSlugPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
      throw new BadRequestException('slug must be lower-case words separated by hyphens');
    }
    return value;
  }
}

@Injectable()
export class ArticlesService {
  private readonly articles: Article[] = [];

  create(dto: CreateArticleDto): Article {
    const slug = dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const article: Article = { slug, title: dto.title, summary: dto.summary };
    this.articles.push(article);
    return article;
  }

  list(limit: number): Article[] {
    return this.articles.slice(0, limit);
  }

  find(slug: string): Article | undefined {
    return this.articles.find((article) => article.slug === slug);
  }
}

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Post()
  create(@Body() dto: CreateArticleDto): Article {
    return this.articles.create(dto);
  }

  @Get()
  list(@Query() query: ListArticlesQuery): Article[] {
    return this.articles.list(query.limit ?? 10);
  }

  @Get(':slug')
  find(@Param('slug', ParseSlugPipe) slug: string): Article {
    const article = this.articles.find(slug);
    if (!article) throw new NotFoundException(`article ${slug} not found`);
    return article;
  }
}

@Module({
  controllers: [ArticlesController],
  providers: [
    ArticlesService,
    { provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }) },
  ],
})
export class AppModule {}
