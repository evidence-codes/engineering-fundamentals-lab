export interface Order {
  id: string;
  coupon?: string;
  notes: string | null;
  quantity?: number;
}

export function couponCode(order: Order): string {
  return order.coupon?.toUpperCase() ?? 'NONE';
}

export function noteLength(order: Order): number {
  return order.notes?.length ?? 0;
}

export function quantityOrDefault(order: Order): number {
  return order.quantity ?? 1;
}

export function firstOrderId(orders: Order[]): string {
  const first = orders[0];
  return first === undefined ? 'none' : first.id;
}
