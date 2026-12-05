export interface Order {
  id: string;
  coupon?: string;
  notes: string | null;
  quantity?: number;
}

export function couponCode(order: Order): string {
  return order.coupon.toUpperCase();
}

export function noteLength(order: Order): number {
  return order.notes.length;
}

export function quantityOrDefault(order: Order): number {
  return order.quantity || 1;
}

export function firstOrderId(orders: Order[]): string {
  return orders[0]!.id;
}
