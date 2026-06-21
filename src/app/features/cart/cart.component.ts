import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="container my-4">
      <h4 class="fw-bold mb-4">
        <i class="bi bi-cart3 me-2 text-primary"></i>Shopping Cart
        <span class="badge bg-primary ms-2 fs-6">{{ cart.itemCount() }}</span>
      </h4>

      @if (cart.items().length === 0) {
        <div class="text-center py-5">
          <i class="bi bi-cart-x fs-1 text-muted"></i>
          <h5 class="mt-3 text-muted">Your cart is empty</h5>
          <p class="text-muted">Add items from our product catalog.</p>
          <a routerLink="/products" class="btn btn-primary mt-2">Continue Shopping</a>
        </div>
      } @else {
        <div class="row g-4">
          <!-- Cart Items -->
          <div class="col-lg-8">
            <div class="card border-0 shadow-sm">
              <div class="card-body p-0">
                @for (item of cart.items(); track item.id; let last = $last) {
                  <div class="p-3 d-flex gap-3 align-items-center" [class.border-bottom]="!last">
                    <img [src]="item.product?.images?.[0]?.url ?? fallbackImg"
                      [alt]="item.product?.name"
                      style="width:80px;height:80px;object-fit:contain;border-radius:8px;background:#f8f9fa;padding:8px;"
                      (error)="onImgError($event)">

                    <div class="flex-grow-1 min-w-0">
                      <a [routerLink]="['/products', item.product?.slug]" class="text-decoration-none">
                        <div class="fw-semibold text-dark" style="overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">
                          {{ item.product?.name }}
                        </div>
                      </a>
                      <div class="text-muted small">{{ item.product?.brand?.name }}</div>
                      <div class="fw-bold mt-1">&#8377;{{ (item.product?.our_price ?? 0) | number:'1.0-0' }}</div>
                    </div>

                    <div class="d-flex align-items-center gap-1 flex-shrink-0">
                      <button class="qty-btn" (click)="updateQty(item.id, item.quantity - 1)">
                        <i class="bi bi-dash"></i>
                      </button>
                      <span class="qty-display">{{ item.quantity }}</span>
                      <button class="qty-btn" (click)="updateQty(item.id, item.quantity + 1)">
                        <i class="bi bi-plus"></i>
                      </button>
                    </div>

                    <div class="text-end flex-shrink-0" style="min-width:90px;">
                      <div class="fw-bold">&#8377;{{ ((item.product?.our_price ?? 0) * item.quantity) | number:'1.0-0' }}</div>
                      <button class="btn btn-link btn-sm text-danger p-0 mt-1" (click)="removeItem(item.id)">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="col-lg-4">
            <div class="card border-0 shadow-sm">
              <div class="card-body">
                <h6 class="fw-bold mb-3">Order Summary</h6>

                <div class="d-flex justify-content-between small mb-2">
                  <span>Subtotal ({{ cart.itemCount() }} items)</span>
                  <span>&#8377;{{ cart.total() | number:'1.0-0' }}</span>
                </div>
                <div class="d-flex justify-content-between small mb-2">
                  <span>Delivery Fee</span>
                  <span [class.text-success]="cart.total() > 5000">
                    {{ cart.total() > 5000 ? 'FREE' : '₹99' }}
                  </span>
                </div>
                <hr>
                <div class="d-flex justify-content-between fw-bold mb-3">
                  <span>Total</span>
                  <span>&#8377;{{ (cart.total() + (cart.total() > 5000 ? 0 : 99)) | number:'1.0-0' }}</span>
                </div>

                @if (cart.total() <= 5000) {
                  <div class="alert alert-info py-2 small mb-3">
                    <i class="bi bi-truck me-2"></i>Add ₹{{ (5000 - cart.total()) | number:'1.0-0' }} more for FREE delivery!
                  </div>
                }

                <a routerLink="/checkout" class="btn btn-primary w-100 btn-lg mb-2">
                  Proceed to Checkout <i class="bi bi-arrow-right ms-2"></i>
                </a>
                <a routerLink="/products" class="btn btn-outline-secondary w-100 btn-sm">
                  Continue Shopping
                </a>
              </div>
            </div>

            <!-- Savings -->
            @if (totalSavings() > 0) {
              <div class="alert alert-success mt-3">
                <i class="bi bi-tag-fill me-2"></i>
                You're saving <strong>&#8377;{{ totalSavings() | number:'1.0-0' }}</strong> vs online prices!
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class CartComponent implements OnInit {
  cart = inject(CartService);
  auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  readonly fallbackImg = 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400';

  get totalSavings(): () => number {
    return () => this.cart.items().reduce((acc, item) => {
      const maxCompetitor = Math.max(
        item.product?.competitor_amazon_price ?? 0,
        item.product?.competitor_flipkart_price ?? 0
      );
      return acc + (maxCompetitor > (item.product?.our_price ?? 0) ? (maxCompetitor - (item.product?.our_price ?? 0)) * item.quantity : 0);
    }, 0);
  }

  async ngOnInit(): Promise<void> {
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return;
    }
    await this.cart.loadCart();
  }

  async updateQty(id: string, qty: number): Promise<void> {
    const { error } = await this.cart.updateQuantity(id, qty);
    if (error) this.toast.error(error);
  }

  async removeItem(id: string): Promise<void> {
    const { error } = await this.cart.removeItem(id);
    if (error) this.toast.error(error);
    else this.toast.success('Item removed from cart');
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImg;
  }
}
