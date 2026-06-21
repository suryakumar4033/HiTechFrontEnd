import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { Product, Category, Brand, ProductFilters } from '../../../core/models';
import { ProductCardComponent } from '../../../shared/product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, FormsModule, ProductCardComponent],
  template: `
    <div class="container my-4">
      <!-- Breadcrumb -->
      <nav aria-label="breadcrumb" class="mb-3">
        <ol class="breadcrumb">
          <li class="breadcrumb-item"><a routerLink="/">Home</a></li>
          <li class="breadcrumb-item active">Products</li>
        </ol>
      </nav>

      <div class="row g-4">
        <!-- Filters Sidebar -->
        <div class="col-lg-3 d-none d-lg-block">
          <div class="filter-sidebar">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Filters</h6>
              <button class="btn btn-link btn-sm p-0 text-muted" (click)="clearFilters()">Clear All</button>
            </div>

            <!-- Category -->
            <div class="mb-4">
              <div class="fw-semibold small mb-2">Category</div>
              @for (cat of categories(); track cat.id) {
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="category" [id]="'cat-'+cat.id"
                    [value]="cat.id" [(ngModel)]="filters.category_id" (change)="applyFilters()">
                  <label class="form-check-label small" [for]="'cat-'+cat.id">{{ cat.name }}</label>
                </div>
              }
            </div>

            <!-- Brand -->
            <div class="mb-4">
              <div class="fw-semibold small mb-2">Brand</div>
              @for (brand of brands(); track brand.id) {
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="brand" [id]="'brand-'+brand.id"
                    [value]="brand.id" [(ngModel)]="filters.brand_id" (change)="applyFilters()">
                  <label class="form-check-label small" [for]="'brand-'+brand.id">{{ brand.name }}</label>
                </div>
              }
            </div>

            <!-- Price Range -->
            <div class="mb-4">
              <div class="fw-semibold small mb-2">Price Range</div>
              <div class="row g-2">
                <div class="col-6">
                  <input type="number" class="form-control form-control-sm" placeholder="Min"
                    [(ngModel)]="filters.min_price" (change)="applyFilters()">
                </div>
                <div class="col-6">
                  <input type="number" class="form-control form-control-sm" placeholder="Max"
                    [(ngModel)]="filters.max_price" (change)="applyFilters()">
                </div>
              </div>
            </div>

            <!-- Rating -->
            <div class="mb-4">
              <div class="fw-semibold small mb-2">Minimum Rating</div>
              @for (r of [4, 3, 2, 1]; track r) {
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="rating" [id]="'r'+r"
                    [value]="r" [(ngModel)]="filters.min_rating" (change)="applyFilters()">
                  <label class="form-check-label small d-flex align-items-center gap-1" [for]="'r'+r">
                    <span class="stars">
                      @for (s of getStars(r); track $index) {
                        <i class="bi bi-star-fill" style="font-size:12px;"></i>
                      }
                    </span>
                    & above
                  </label>
                </div>
              }
            </div>

            <!-- Deals -->
            <div class="mb-3">
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="deals" [(ngModel)]="filters.is_deal_of_day" (change)="applyFilters()">
                <label class="form-check-label small fw-semibold" for="deals">
                  <span class="deal-badge">Deal</span> Only Deals
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Grid -->
        <div class="col-lg-9">
          <!-- Top bar -->
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div class="text-muted small">
              @if (!loading()) {
                Showing {{ products().length }} of {{ totalCount() }} products
              }
            </div>
            <div class="d-flex gap-2 align-items-center">
              <select class="form-select form-select-sm" style="width: auto;" [(ngModel)]="filters.sort_by" (change)="applyFilters()">
                <option value="">Best Match</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>

          <!-- Active filters chips -->
          <div class="d-flex flex-wrap gap-2 mb-3">
            @if (filters.search) {
              <span class="badge bg-primary-subtle text-primary d-flex align-items-center gap-1">
                "{{ filters.search }}"
                <button class="btn-close btn-close-sm ms-1" style="font-size:9px;" (click)="clearSearch()"></button>
              </span>
            }
          </div>

          @if (loading()) {
            <div class="row g-3">
              @for (s of [1,2,3,4,5,6,7,8]; track s) {
                <div class="col-6 col-md-4">
                  <div class="card border-0 shadow-sm">
                    <div class="placeholder-glow">
                      <div class="placeholder bg-secondary w-100" style="height:200px;"></div>
                      <div class="p-3">
                        <div class="placeholder col-6 mb-2"></div>
                        <div class="placeholder col-10 mb-2"></div>
                        <div class="placeholder col-4"></div>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          } @else if (products().length === 0) {
            <div class="text-center py-5">
              <i class="bi bi-search fs-1 text-muted"></i>
              <h5 class="mt-3 text-muted">No products found</h5>
              <p class="text-muted">Try adjusting your filters</p>
              <button class="btn btn-primary" (click)="clearFilters()">Clear Filters</button>
            </div>
          } @else {
            <div class="row g-3">
              @for (product of products(); track product.id) {
                <div class="col-6 col-md-4">
                  <app-product-card [product]="product" />
                </div>
              }
            </div>

            <!-- Pagination -->
            @if (getTotalPages() > 1) {
              <nav class="mt-4">
                <ul class="pagination justify-content-center">
                  <li class="page-item" [class.disabled]="filters.page === 1">
                    <button class="page-link" (click)="changePage((filters.page ?? 1) - 1)">
                      <i class="bi bi-chevron-left"></i>
                    </button>
                  </li>
                  @for (p of getPageNumbers(); track p) {
                    <li class="page-item" [class.active]="p === filters.page">
                      <button class="page-link" (click)="changePage(p)">{{ p }}</button>
                    </li>
                  }
                  <li class="page-item" [class.disabled]="filters.page === getTotalPages()">
                    <button class="page-link" (click)="changePage((filters.page ?? 1) + 1)">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            }
          }
        </div>
      </div>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  private productSvc = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  totalCount = signal(0);
  loading = signal(true);

  filters: ProductFilters = { page: 1, page_size: 12 };

  getTotalPages(): number {
    return Math.ceil(this.totalCount() / (this.filters.page_size ?? 12));
  }

  getPageNumbers(): number[] {
    const total = this.getTotalPages();
    const current = this.filters.page ?? 1;
    const pages: number[] = [];
    for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
      pages.push(i);
    }
    return pages;
  }

  async ngOnInit(): Promise<void> {
    const [cats, brands] = await Promise.all([
      this.productSvc.getCategories(),
      this.productSvc.getBrands()
    ]);
    this.categories.set(cats);
    this.brands.set(brands);

    this.route.queryParams.subscribe(params => {
      if (params['search']) this.filters.search = params['search'];
      if (params['category']) {
        const cat = cats.find(c => c.slug === params['category']);
        if (cat) this.filters.category_id = cat.id;
      }
      if (params['brand']) {
        const brand = brands.find(b => b.slug === params['brand']);
        if (brand) this.filters.brand_id = brand.id;
      }
      if (params['deals']) this.filters.is_deal_of_day = true;
      this.loadProducts();
    });
  }

  async loadProducts(): Promise<void> {
    this.loading.set(true);
    const { data, count } = await this.productSvc.getProducts(this.filters);
    this.products.set(data);
    this.totalCount.set(count);
    this.loading.set(false);
  }

  applyFilters(): void {
    this.filters.page = 1;
    this.loadProducts();
  }

  clearFilters(): void {
    this.filters = { page: 1, page_size: 12 };
    this.router.navigate(['/products']);
    this.loadProducts();
  }

  clearSearch(): void {
    this.filters.search = undefined;
    this.applyFilters();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.getTotalPages()) return;
    this.filters.page = page;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStars(n: number): number[] {
    return Array(n).fill(0);
  }
}
