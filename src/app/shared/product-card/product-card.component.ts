import { Component, Input, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Product } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="product-card h-100 position-relative" (click)="goToDetail()">
      @if (product.is_deal_of_day) {
        <span class="deal-badge position-absolute top-0 start-0 m-2">Deal</span>
      }
      @if (savingsPercent > 0) {
        <span class="badge bg-success position-absolute top-0 end-0 m-2">-{{ savingsPercent }}%</span>
      }

      <img
        [src]="productImage"
        [alt]="product.name"
        class="card-img-top"
        loading="lazy"
        (error)="onImgError($event)"
      />

      <div class="p-3">
        <div class="text-muted small mb-1">{{ product.brand?.name }}</div>
        <h6 class="mb-1 fw-semibold" style="height: 42px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
          {{ product.name }}
        </h6>

        @if (product.ram || product.rom) {
          <div class="d-flex gap-1 mb-2 flex-wrap">
            @if (product.ram) {
              <span class="badge bg-light text-dark border" style="font-size:10px;">{{ product.ram }}</span>
            }
            @if (product.rom) {
              <span class="badge bg-light text-dark border" style="font-size:10px;">{{ product.rom }}</span>
            }
          </div>
        }

        <div class="d-flex align-items-center gap-1 mb-2">
          <span class="stars">
            @for (s of starsArray; track $index) {
              <i class="bi" [class.bi-star-fill]="s === 'full'" [class.bi-star-half]="s === 'half'" [class.bi-star]="s === 'empty'"></i>
            }
          </span>
          <small class="text-muted">({{ product.review_count }})</small>
        </div>

        <div class="d-flex align-items-baseline gap-2 mb-2">
          <span class="price-our">&#8377;{{ product.our_price | number:'1.0-0' }}</span>
          @if (product.mrp && product.mrp > product.our_price) {
            <span class="price-mrp">&#8377;{{ product.mrp | number:'1.0-0' }}</span>
          }
        </div>

        @if (maxCompetitorPrice > product.our_price) {
          <div class="savings-chip mb-2">
            Save &#8377;{{ (maxCompetitorPrice - product.our_price) | number:'1.0-0' }} vs online
          </div>
        }

        <button
          class="btn btn-primary btn-sm w-100 mt-1"
          [class.btn-outline-primary]="inCart"
          (click)="addToCart($event)"
          [disabled]="product.stock === 0"
        >
          <i class="bi me-1" [class.bi-cart-plus]="!inCart" [class.bi-cart-check]="inCart"></i>
          {{ product.stock === 0 ? 'Out of Stock' : (inCart ? 'In Cart' : 'Add to Cart') }}
        </button>
      </div>
    </div>
  `
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private cart = inject(CartService);
  private toast = inject(ToastService);
  private auth = inject(AuthService);
  private router = inject(Router);

  get productImage(): string {
    const primary = this.product.images?.find(i => i.is_primary);
    return primary?.url ?? this.product.images?.[0]?.url ?? this.fallbackImage;
  }

  private readonly fallbackImage = 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400';

  get savingsPercent(): number {
    if (!this.product.mrp || this.product.mrp <= this.product.our_price) return 0;
    return Math.round(((this.product.mrp - this.product.our_price) / this.product.mrp) * 100);
  }

  get maxCompetitorPrice(): number {
    return Math.max(
      this.product.competitor_amazon_price ?? 0,
      this.product.competitor_flipkart_price ?? 0
    );
  }

  get starsArray(): ('full' | 'half' | 'empty')[] {
    const r = this.product.rating;
    return [1, 2, 3, 4, 5].map(n => {
      if (r >= n) return 'full';
      if (r >= n - 0.5) return 'half';
      return 'empty';
    });
  }

  get inCart(): boolean {
    return this.cart.isInCart(this.product.id);
  }

  goToDetail(): void {
    this.router.navigate(['/products', this.product.slug]);
  }

  async addToCart(event: Event): Promise<void> {
    event.stopPropagation();
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return;
    }
    const { error } = await this.cart.addToCart(this.product);
    if (error) {
      this.toast.error(error);
    } else {
      this.toast.success(`${this.product.name} added to cart`);
    }
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImage;
  }
}
