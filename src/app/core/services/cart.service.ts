import { Injectable, signal, inject, computed } from '@angular/core';
import { CartItem, Product } from '../models';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  items = signal<CartItem[]>([]);

  itemCount = computed(() => this.items().reduce((acc, i) => acc + i.quantity, 0));

  total = computed(() =>
    this.items().reduce((acc, i) => acc + (i.product?.our_price ?? 0) * i.quantity, 0)
  );

  async loadCart(): Promise<void> {
    if (!this.auth.isLoggedIn) {
      this.items.set([]);
      return;
    }
    const items = await this.api.get<CartItem[]>('cart');
    this.items.set(items);
  }

  async addToCart(product: Product, quantity = 1): Promise<{ error: string | null }> {
    if (!this.auth.isLoggedIn) return { error: 'Please login to add items to cart' };

    const existing = this.items().find(i => i.product_id === product.id);
    if (existing) {
      return this.updateQuantity(existing.id, existing.quantity + quantity);
    }

    try {
      await this.api.post('cart', { product_id: product.id, quantity });
      await this.loadCart();
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to add to cart';
      return { error: msg };
    }
  }

  async updateQuantity(cartItemId: string, quantity: number): Promise<{ error: string | null }> {
    if (quantity <= 0) return this.removeItem(cartItemId);

    try {
      await this.api.put(`cart/${cartItemId}`, { quantity });
      this.items.update(items =>
        items.map(i => i.id === cartItemId ? { ...i, quantity } : i)
      );
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update quantity';
      return { error: msg };
    }
  }

  async removeItem(cartItemId: string): Promise<{ error: string | null }> {
    try {
      await this.api.delete(`cart/${cartItemId}`);
      this.items.update(items => items.filter(i => i.id !== cartItemId));
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to remove item';
      return { error: msg };
    }
  }

  async clearCart(): Promise<void> {
    if (!this.auth.isLoggedIn) return;
    try {
      await this.api.delete('cart');
      this.items.set([]);
    } catch {
      // Ignore errors
    }
  }

  isInCart(productId: string): boolean {
    return this.items().some(i => i.product_id === productId);
  }
}
