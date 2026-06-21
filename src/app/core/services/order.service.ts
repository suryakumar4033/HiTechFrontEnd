import { Injectable, inject } from '@angular/core';
import { Address, Order, OrderItem } from '../models';
import { ApiService } from './api.service';
import { CartService } from './cart.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private api = inject(ApiService);
  private cart = inject(CartService);

  async getOrders(): Promise<Order[]> {
    return this.api.get<Order[]>('orders');
  }

  async getAllOrders(): Promise<Order[]> {
    return this.api.get<Order[]>('orders/all');
  }

  async getOrderById(id: string): Promise<Order | null> {
    try {
      return await this.api.get<Order>(`orders/${id}`);
    } catch {
      return null;
    }
  }

  async placeOrder(params: {
    addressId: string | null;
    deliveryType: 'delivery' | 'pickup';
    paymentMode: 'cod' | 'upi' | 'bank_transfer';
    paymentReference?: string;
    notes?: string;
  }): Promise<{ orderId: string | null; error: string | null }> {
    const cartItems = this.cart.items();
    if (!cartItems.length) return { orderId: null, error: 'Cart is empty' };

    try {
      const result = await this.api.post<{ id: string; order_number: string }>('orders', {
        addressId: params.addressId,
        deliveryType: params.deliveryType,
        paymentMode: params.paymentMode,
        paymentReference: params.paymentReference ?? null,
        notes: params.notes ?? null
      });
      return { orderId: result.id, error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Order creation failed';
      return { orderId: null, error: msg };
    }
  }

  async updateOrderStatus(id: string, status: Order['status'], adminNotes?: string): Promise<{ error: string | null }> {
    try {
      await this.api.put(`orders/${id}`, { status, adminNotes });
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update order';
      return { error: msg };
    }
  }

  async getAddresses(): Promise<Address[]> {
    return this.api.get<Address[]>('addresses');
  }

  async createAddress(address: Omit<Address, 'id' | 'user_id' | 'created_at'>): Promise<{ data: Address | null; error: string | null }> {
    try {
      const data = await this.api.post<Address>('addresses', address);
      return { data, error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create address';
      return { data: null, error: msg };
    }
  }

  async deleteAddress(id: string): Promise<{ error: string | null }> {
    try {
      await this.api.delete(`addresses/${id}`);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to delete address';
      return { error: msg };
    }
  }
}
