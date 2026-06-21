import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { Product, Category, Brand } from '../../core/models';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    <div>
      <!-- Hero Banner -->
      <section class="container my-4">
        <div class="hero-banner">
          <div class="row align-items-center">
            <div class="col-md-7">
              <div class="badge bg-warning text-dark mb-3">Wholesale Prices</div>
              <h1 class="fw-bold mb-3" style="font-size: 2.2rem;">
                Buy Mobiles at<br>
                <span style="color: #ffd700;">Near-Wholesale Prices</span>
              </h1>
              <p class="mb-4 opacity-75" style="font-size: 1.05rem;">
                We show you exactly how much you save vs Amazon & Flipkart —
                no bank offers or card discounts needed.
              </p>
              <div class="d-flex gap-3 flex-wrap">
                <a routerLink="/products" class="btn btn-warning btn-lg fw-semibold">
                  <i class="bi bi-phone me-2"></i>Shop Mobiles
                </a>
                <a routerLink="/service" class="btn btn-outline-light btn-lg">
                  <i class="bi bi-tools me-2"></i>Book Repair
                </a>
              </div>
            </div>
            <div class="col-md-5 text-center mt-4 mt-md-0 d-none d-md-block">
              <img src="https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=400"
                alt="Latest Smartphones" class="img-fluid rounded-3" style="max-height: 260px; object-fit: cover;">
            </div>
          </div>
        </div>
      </section>

      <!-- Feature Chips -->
      <section class="container mb-4">
        <div class="row g-3">
          @for (feature of features; track feature.icon) {
            <div class="col-6 col-md-3">
              <div class="d-flex align-items-center gap-3 p-3 bg-white rounded border">
                <div class="rounded-circle bg-primary-subtle d-flex align-items-center justify-content-center" style="width:40px;height:40px;background:var(--primary-light) !important;">
                  <i class="bi fs-5 text-primary" [class]="'bi-' + feature.icon"></i>
                </div>
                <div>
                  <div class="fw-semibold small">{{ feature.title }}</div>
                  <div class="text-muted" style="font-size:11px;">{{ feature.sub }}</div>
                </div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Categories -->
      <section class="container mb-5">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <div class="section-heading">Shop by Category</div>
          </div>
          <a routerLink="/products" class="btn btn-outline-primary btn-sm">View All</a>
        </div>
        <div class="row g-3">
          @for (cat of categories(); track cat.id) {
            <div class="col-4 col-md-2">
              <a [routerLink]="['/products']" [queryParams]="{category: cat.slug}"
                class="text-decoration-none">
                <div class="text-center p-3 bg-white rounded border card-hoverable">
                  <div class="rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                    style="width:50px;height:50px;background:var(--primary-light);">
                    <i class="bi fs-4 text-primary" [class]="'bi-' + (cat.icon ?? 'phone')"></i>
                  </div>
                  <div class="small fw-semibold text-dark">{{ cat.name }}</div>
                </div>
              </a>
            </div>
          }
        </div>
      </section>

      <!-- Deals of the Day -->
      @if (deals().length > 0) {
        <section class="container mb-5">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <div class="section-heading d-flex align-items-center gap-2">
                <span class="deal-badge">HOT</span>
                Deals of the Day
              </div>
            </div>
            <a routerLink="/products" [queryParams]="{deals: 'true'}" class="btn btn-outline-primary btn-sm">See All</a>
          </div>
          <div class="row g-3">
            @for (product of deals(); track product.id) {
              <div class="col-6 col-md-4 col-lg-2">
                <app-product-card [product]="product" />
              </div>
            }
          </div>
        </section>
      }

      <!-- Featured Products -->
      @if (featured().length > 0) {
        <section class="container mb-5">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="section-heading">Featured Phones</div>
            <a routerLink="/products" class="btn btn-outline-primary btn-sm">View All</a>
          </div>
          <div class="row g-3">
            @for (product of featured(); track product.id) {
              <div class="col-6 col-md-4 col-lg-3">
                <app-product-card [product]="product" />
              </div>
            }
          </div>
        </section>
      }

      <!-- Brands -->
      @if (brands().length > 0) {
        <section class="container mb-5">
          <div class="section-heading mb-3">Shop by Brand</div>
          <div class="row g-3">
            @for (brand of brands(); track brand.id) {
              <div class="col-4 col-md-2">
                <a [routerLink]="['/products']" [queryParams]="{brand: brand.slug}"
                  class="text-decoration-none">
                  <div class="text-center p-3 bg-white rounded border card-hoverable">
                    <div class="fw-semibold text-dark small">{{ brand.name }}</div>
                  </div>
                </a>
              </div>
            }
          </div>
        </section>
      }

      <!-- Service Banner -->
      <section class="container mb-5">
        <div class="row g-3">
          <div class="col-md-6">
            <div class="rounded-3 p-4 h-100 d-flex align-items-center gap-4"
              style="background: linear-gradient(135deg, #e8f5e9, #c8e6c9);">
              <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                style="width:64px;height:64px;background:white;">
                <i class="bi bi-tools text-success fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold mb-1">Doorstep Repair Service</h5>
                <p class="text-muted small mb-3">Book a technician to fix your phone at home. Screen, battery, charging port & more.</p>
                <a routerLink="/service" class="btn btn-success btn-sm">Book Now</a>
              </div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="rounded-3 p-4 h-100 d-flex align-items-center gap-4"
              style="background: linear-gradient(135deg, #fff8e1, #fff3cd);">
              <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                style="width:64px;height:64px;background:white;">
                <i class="bi bi-currency-rupee text-warning fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold mb-1">Wholesale Price Advantage</h5>
                <p class="text-muted small mb-3">We show transparent pricing — see how much you save vs Amazon & Flipkart on every product.</p>
                <a routerLink="/products" class="btn btn-warning btn-sm">Compare Prices</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `
})
export class HomeComponent implements OnInit {
  private productSvc = inject(ProductService);

  featured = signal<Product[]>([]);
  deals = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);

  features = [
    { icon: 'truck', title: 'Free Delivery', sub: 'On orders above ₹5000' },
    { icon: 'shield-check', title: 'Genuine Products', sub: '100% authentic' },
    { icon: 'arrow-counterclockwise', title: 'Easy Returns', sub: '7-day return policy' },
    { icon: 'headset', title: '24/7 Support', sub: 'We are here for you' }
  ];

  async ngOnInit(): Promise<void> {
    const [featured, deals, categories, brands] = await Promise.all([
      this.productSvc.getFeaturedProducts(),
      this.productSvc.getDealsOfDay(),
      this.productSvc.getCategories(),
      this.productSvc.getBrands()
    ]);
    this.featured.set(featured);
    this.deals.set(deals);
    this.categories.set(categories);
    this.brands.set(brands);
  }
}
