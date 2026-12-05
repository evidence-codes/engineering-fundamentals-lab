export interface Product {
  id: string;
  name: string;
  price: number;
  tags?: string[];
}

export const SAMPLE: Product = { id: 'p1', name: 'Pen', price: 3 };

export function makeProduct(id: string, name: string, price: number): Product {
  return { id, name, price };
}

export function rename(product: Product, name: string): Product {
  return { ...product, name };
}

export function withTag(product: Product, tag: string): Product {
  return { ...product, tags: [...(product.tags ?? []), tag] };
}
