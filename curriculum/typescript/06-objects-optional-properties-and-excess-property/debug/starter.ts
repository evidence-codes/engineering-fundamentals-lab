export interface Product {
  id: string;
  name: string;
  price: number;
  tags?: string[];
}

export const SAMPLE: Product = { id: 'p1', name: 'Pen' };

export function makeProduct(id: string, name: string, price: number): Product {
  return { id, name, price, currency: 'EUR' };
}

export function rename(product: Product, name: string): Product {
  product.name = name;
  return product;
}

export function withTag(product: Product, tag: string): Product {
  const copy = { ...product, tags: product.tags ?? [] };
  copy.tags.push(tag);
  return copy;
}
