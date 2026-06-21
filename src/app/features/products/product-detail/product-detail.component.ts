import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DecimalPipe, KeyValuePipe, DatePipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Review } from '../../../core/models';
import { ProductCardComponent } from '../../../shared/product-card/product-card.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, KeyValuePipe, DatePipe, ProductCardComponent],
  template: `
    @if (loading()) {
      <div class="container my-5 text-center">
        <div class="spinner-border text-primary"></div>
      </div>
    } @else if (!product()) {
      <div class="container my-5 text-center">
        <i class="bi bi-exclamation-triangle fs-1 text-muted"></i>
        <h4 class="mt-3">Product not found</h4>
        <a routerLink="/products" class="btn btn-primary mt-2">Browse Products</a>
      </div>
    } @else {
      <div class="container my-4">
        <!-- Breadcrumb -->
        <nav aria-label="breadcrumb" class="mb-3">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><a routerLink="/">Home</a></li>
            <li class="breadcrumb-item"><a routerLink="/products">Products</a></li>
            <li class="breadcrumb-item active">{{ product()!.name }}</li>
          </ol>
        </nav>

        <div class="row g-4 mb-5">
          <!-- Images -->
          <div class="col-md-5">
            <div class="bg-white rounded-3 border p-4 text-center position-relative mb-3">
              @if (product()!.is_deal_of_day) {
                <span class="deal-badge position-absolute top-0 start-0 m-3">Deal of Day</span>
              }
              <img [src]="selectedImage()" [alt]="product()!.name"
                class="img-fluid" style="max-height: 350px; object-fit: contain;"
                (error)="onImgError($event)">
            </div>
            @if ((product()!.images?.length ?? 0) > 1) {
              <div class="d-flex gap-2 flex-wrap">
                @for (img of product()!.images; track img.id) {
                  <img [src]="img.url" [alt]="img.alt_text ?? ''"
                    class="product-gallery-thumb"
                    [class.active]="selectedImage() === img.url"
                    (click)="selectedImage.set(img.url)"
                    (error)="onImgError($event)">
                }
              </div>
            }
          </div>

          <!-- Details -->
          <div class="col-md-7">
            <div class="text-muted small mb-1">{{ product()!.brand?.name }}</div>
            <h2 class="fw-bold mb-2">{{ product()!.name }}</h2>

            <!-- Rating -->
            <div class="d-flex align-items-center gap-2 mb-3">
              <span class="badge" style="background:#388e3c;">
                {{ product()!.rating }} <i class="bi bi-star-fill ms-1"></i>
              </span>
              <span class="text-muted small">{{ product()!.review_count }} ratings</span>
              @if (product()!.stock > 0) {
                <span class="text-success small fw-semibold"><i class="bi bi-check-circle me-1"></i>In Stock ({{ product()!.stock }})</span>
              } @else {
                <span class="text-danger small fw-semibold"><i class="bi bi-x-circle me-1"></i>Out of Stock</span>
              }
            </div>

            <!-- Price Comparison Block -->
            <div class="price-compare mb-3">
              <div class="fw-bold small text-muted mb-2">PRICE COMPARISON</div>
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <span class="text-muted small">Our Price:</span>
                <span style="font-size:1.8rem;font-weight:800;color:var(--neutral-900);">
                  &#8377;{{ product()!.our_price | number:'1.0-0' }}
                </span>
                @if (product()!.mrp && product()!.mrp! > product()!.our_price) {
                  <span class="text-muted text-decoration-line-through">&#8377;{{ product()!.mrp | number:'1.0-0' }}</span>
                  <span class="text-success fw-bold">{{ savingsPercent() }}% off MRP</span>
                }
              </div>
              @if (product()!.competitor_amazon_price || product()!.competitor_flipkart_price) {
                <div class="row g-2 mt-1">
                  @if (product()!.competitor_amazon_price) {
                    <div class="col-auto">
                      <div class="d-flex align-items-center gap-2 p-2 rounded bg-white border">
                        <span class="fw-semibold" style="color:#f90;font-size:13px;">amazon</span>
                        <span class="fw-bold">&#8377;{{ product()!.competitor_amazon_price | number:'1.0-0' }}</span>
                        @if (product()!.competitor_amazon_price! > product()!.our_price) {
                          <span class="savings-chip">Save &#8377;{{ (product()!.competitor_amazon_price! - product()!.our_price) | number:'1.0-0' }}</span>
                        }
                      </div>
                    </div>
                  }
                  @if (product()!.competitor_flipkart_price) {
                    <div class="col-auto">
                      <div class="d-flex align-items-center gap-2 p-2 rounded bg-white border">
                        <span class="fw-semibold" style="color:#2874f0;font-size:13px;">flipkart</span>
                        <span class="fw-bold">&#8377;{{ product()!.competitor_flipkart_price | number:'1.0-0' }}</span>
                        @if (product()!.competitor_flipkart_price! > product()!.our_price) {
                          <span class="savings-chip">Save &#8377;{{ (product()!.competitor_flipkart_price! - product()!.our_price) | number:'1.0-0' }}</span>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Variants -->
            @if (product()!.ram || product()!.rom) {
              <div class="d-flex gap-2 mb-3">
                @if (product()!.ram) {
                  <span class="badge bg-secondary">{{ product()!.ram }} RAM</span>
                }
                @if (product()!.rom) {
                  <span class="badge bg-secondary">{{ product()!.rom }} Storage</span>
                }
                @if (product()!.color) {
                  <span class="badge bg-secondary">{{ product()!.color }}</span>
                }
              </div>
            }

            <!-- Key Features -->
            @if (product()!.key_features?.length) {
              <ul class="list-unstyled mb-3">
                @for (feature of product()!.key_features; track $index) {
                  <li class="small mb-1">
                    <i class="bi bi-check2 text-success me-2"></i>{{ feature }}
                  </li>
                }
              </ul>
            }

            <!-- CTA -->
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-primary btn-lg px-5"
                [disabled]="product()!.stock === 0 || addingToCart()"
                (click)="addToCart()">
                @if (addingToCart()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>
                } @else {
                  <i class="bi bi-cart-plus me-2"></i>
                }
                {{ product()!.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
              </button>
              <a routerLink="/cart" class="btn btn-outline-primary btn-lg">
                <i class="bi bi-bag me-2"></i>Buy Now
              </a>
            </div>

            <!-- Delivery -->
            <div class="mt-3 p-3 bg-light rounded">
              <div class="small d-flex align-items-center gap-2 mb-1">
                <i class="bi bi-truck text-primary"></i>
                <span class="fw-semibold">Free Delivery</span> on orders above ₹5000
              </div>
              <div class="small d-flex align-items-center gap-2">
                <i class="bi bi-arrow-counterclockwise text-primary"></i>
                <span class="fw-semibold">7-Day Return</span> policy applies
              </div>
            </div>
          </div>
        </div>

        <!-- Specifications -->
        @if (product()!.specifications && specKeys().length > 0) {
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
              <h5 class="fw-bold mb-3">Specifications</h5>
              <div class="row">
                @for (spec of product()!.specifications | keyvalue; track spec.key) {
                  <div class="col-md-6 mb-2">
                    <div class="d-flex gap-2 p-2 bg-light rounded">
                      <span class="text-muted small fw-semibold text-capitalize" style="min-width:120px;">{{ spec.key }}</span>
                      <span class="small">{{ spec.value }}</span>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        <!-- Description -->
        @if (product()!.description) {
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
              <h5 class="fw-bold mb-3">About This Product</h5>
              <p class="text-muted small" style="white-space: pre-line;">{{ product()!.description }}</p>
            </div>
          </div>
        }

        <!-- Reviews -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h5 class="fw-bold mb-3">
              Customer Reviews
              <span class="badge bg-primary ms-2">{{ product()!.review_count }}</span>
            </h5>

            @if (reviews().length === 0) {
              <p class="text-muted small">No reviews yet. Be the first to review!</p>
            } @else {
              @for (review of reviews(); track review.id) {
                <div class="border-bottom pb-3 mb-3">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="badge" style="background:#388e3c;">
                      {{ review.rating }} <i class="bi bi-star-fill ms-1"></i>
                    </span>
                    <span class="fw-semibold small">{{ review.profile?.full_name ?? 'Anonymous' }}</span>
                    <span class="text-muted small ms-auto">{{ review.created_at | date:'mediumDate' }}</span>
                  </div>
                  @if (review.title) { <div class="fw-semibold small">{{ review.title }}</div> }
                  @if (review.comment) { <p class="small text-muted mb-0">{{ review.comment }}</p> }
                </div>
              }
            }
          </div>
        </div>

        <!-- Related Products -->
        @if (related().length > 0) {
          <h5 class="fw-bold mb-3">Related Products</h5>
          <div class="row g-3">
            @for (rp of related(); track rp.id) {
              <div class="col-6 col-md-3">
                <app-product-card [product]="rp" />
              </div>
            }
          </div>
        }
      </div>
    }
  `
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productSvc = inject(ProductService);
  private cart = inject(CartService);
  private toast = inject(ToastService);
  private auth = inject(AuthService);

  product = signal<Product | null>(null);
  reviews = signal<Review[]>([]);
  related = signal<Product[]>([]);
  selectedImage = signal('');
  loading = signal(true);
  addingToCart = signal(false);

  get savingsPercent(): () => number {
    return () => {
      const p = this.product();
      if (!p?.mrp || p.mrp <= p.our_price) return 0;
      return Math.round(((p.mrp - p.our_price) / p.mrp) * 100);
    };
  }

  get specKeys(): () => string[] {
    return () => Object.keys(this.product()?.specifications ?? {});
  }

  async ngOnInit(): Promise<void> {
    this.route.params.subscribe(async params => {
      this.loading.set(true);
      const product = await this.productSvc.getProductBySlug(params['slug']);
      if (!product) {
        this.loading.set(false);
        return;
      }
      this.product.set(product);
      this.selectedImage.set(
        product.images?.find(i => i.is_primary)?.url ??
        product.images?.[0]?.url ??
        'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400'
      );
      this.loading.set(false);

      const [reviews, related] = await Promise.all([
        this.productSvc.getReviews(product.id),
        product.category_id ? this.productSvc.getRelatedProducts(product.category_id, product.id) : Promise.resolve([])
      ]);
      this.reviews.set(reviews);
      this.related.set(related);
    });
  }

  async addToCart(): Promise<void> {
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.addingToCart.set(true);
    const { error } = await this.cart.addToCart(this.product()!);
    this.addingToCart.set(false);
    if (error) {
      this.toast.error(error);
    } else {
      this.toast.success('Added to cart!');
    }
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400';
  }
}
