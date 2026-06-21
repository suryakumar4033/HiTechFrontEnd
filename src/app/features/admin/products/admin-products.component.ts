import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product, Category, Brand } from '../../../core/models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  template: `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="fw-bold mb-0">Products</h4>
        <button class="btn btn-primary btn-sm" (click)="openForm()">
          <i class="bi bi-plus me-1"></i>Add Product
        </button>
      </div>

      @if (showForm()) {
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-transparent fw-bold">
            {{ editingId() ? 'Edit Product' : 'Add New Product' }}
          </div>
          <div class="card-body">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small">Name *</label>
                  <input class="form-control form-control-sm" formControlName="name">
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Slug *</label>
                  <input class="form-control form-control-sm" formControlName="slug">
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Category</label>
                  <select class="form-select form-select-sm" formControlName="category_id">
                    <option value="">Select category</option>
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Brand</label>
                  <select class="form-select form-select-sm" formControlName="brand_id">
                    <option value="">Select brand</option>
                    @for (brand of brands(); track brand.id) {
                      <option [value]="brand.id">{{ brand.name }}</option>
                    }
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Our Price (₹) *</label>
                  <input type="number" class="form-control form-control-sm" formControlName="our_price">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">MRP (₹)</label>
                  <input type="number" class="form-control form-control-sm" formControlName="mrp">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Amazon Price (₹)</label>
                  <input type="number" class="form-control form-control-sm" formControlName="competitor_amazon_price">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Flipkart Price (₹)</label>
                  <input type="number" class="form-control form-control-sm" formControlName="competitor_flipkart_price">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Stock *</label>
                  <input type="number" class="form-control form-control-sm" formControlName="stock">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">RAM</label>
                  <input class="form-control form-control-sm" formControlName="ram" placeholder="e.g. 8GB">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">ROM/Storage</label>
                  <input class="form-control form-control-sm" formControlName="rom" placeholder="e.g. 128GB">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Color</label>
                  <input class="form-control form-control-sm" formControlName="color">
                </div>
                <div class="col-12">
                  <label class="form-label small">Short Description</label>
                  <input class="form-control form-control-sm" formControlName="short_description">
                </div>
                <div class="col-12">
                  <label class="form-label small">Description</label>
                  <textarea class="form-control form-control-sm" formControlName="description" rows="3"></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Key Features (comma separated)</label>
                  <input class="form-control form-control-sm" formControlName="key_features_text" placeholder="Feature 1, Feature 2, ...">
                </div>
                <div class="col-md-3">
                  <div class="form-check mt-4">
                    <input class="form-check-input" type="checkbox" formControlName="is_featured" id="featured">
                    <label class="form-check-label small" for="featured">Featured</label>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-check mt-4">
                    <input class="form-check-input" type="checkbox" formControlName="is_deal_of_day" id="deal">
                    <label class="form-check-label small" for="deal">Deal of the Day</label>
                  </div>
                </div>
              </div>

              <div class="mt-3 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="saving()">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  {{ editingId() ? 'Update' : 'Create' }} Product
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="cancelForm()">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Products Table -->
      <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
          @if (loading()) {
            <div class="text-center p-4"><div class="spinner-border text-primary"></div></div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th class="small">Product</th>
                    <th class="small">Price</th>
                    <th class="small">Stock</th>
                    <th class="small">Status</th>
                    <th class="small">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (product of products(); track product.id) {
                    <tr>
                      <td>
                        <div class="fw-semibold small">{{ product.name }}</div>
                        <div class="text-muted" style="font-size:11px;">{{ product.brand?.name }} · {{ product.category?.name }}</div>
                      </td>
                      <td class="small">
                        <div class="fw-bold">&#8377;{{ product.our_price | number:'1.0-0' }}</div>
                        @if (product.mrp) {
                          <div class="text-muted text-decoration-line-through" style="font-size:11px;">&#8377;{{ product.mrp | number:'1.0-0' }}</div>
                        }
                      </td>
                      <td class="small">
                        <span [class.text-success]="product.stock > 5" [class.text-danger]="product.stock === 0" [class.text-warning]="product.stock > 0 && product.stock <= 5">
                          {{ product.stock }}
                        </span>
                      </td>
                      <td>
                        <div class="d-flex flex-column gap-1">
                          @if (product.is_featured) {
                            <span class="badge bg-primary-subtle text-primary" style="font-size:10px;">Featured</span>
                          }
                          @if (product.is_deal_of_day) {
                            <span class="badge bg-warning-subtle text-warning" style="font-size:10px;">Deal</span>
                          }
                          @if (!product.is_active) {
                            <span class="badge bg-danger-subtle text-danger" style="font-size:10px;">Inactive</span>
                          }
                        </div>
                      </td>
                      <td>
                        <div class="d-flex gap-1">
                          <button class="btn btn-outline-primary btn-sm" (click)="editProduct(product)">
                            <i class="bi bi-pencil"></i>
                          </button>
                          <button class="btn btn-outline-danger btn-sm" (click)="deleteProduct(product.id)">
                            <i class="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class AdminProductsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productSvc = inject(ProductService);
  private toast = inject(ToastService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    category_id: [''],
    brand_id: [''],
    our_price: [0, [Validators.required, Validators.min(0)]],
    mrp: [null as number | null],
    competitor_amazon_price: [null as number | null],
    competitor_flipkart_price: [null as number | null],
    stock: [0, Validators.required],
    ram: [''],
    rom: [''],
    color: [''],
    short_description: [''],
    description: [''],
    key_features_text: [''],
    is_featured: [false],
    is_deal_of_day: [false]
  });

  async ngOnInit(): Promise<void> {
    const [cats, brands, prods] = await Promise.all([
      this.productSvc.getCategories(),
      this.productSvc.getBrands(),
      this.productSvc.getProducts({ page_size: 100 })
    ]);
    this.categories.set(cats);
    this.brands.set(brands);
    this.products.set(prods.data);
    this.loading.set(false);
  }

  openForm(): void {
    this.editingId.set(null);
    this.form.reset({ is_featured: false, is_deal_of_day: false, stock: 0, our_price: 0 });
    this.showForm.set(true);
  }

  editProduct(product: Product): void {
    this.editingId.set(product.id);
    this.form.patchValue({
      ...product,
      key_features_text: (product.key_features ?? []).join(', ')
    });
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);

    const v = this.form.value;
    const keyFeatures = v.key_features_text
      ? v.key_features_text.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const payload: Partial<Product> = {
      name: v.name!,
      slug: v.slug!,
      category_id: v.category_id || null,
      brand_id: v.brand_id || null,
      our_price: Number(v.our_price),
      mrp: v.mrp ? Number(v.mrp) : null,
      competitor_amazon_price: v.competitor_amazon_price ? Number(v.competitor_amazon_price) : null,
      competitor_flipkart_price: v.competitor_flipkart_price ? Number(v.competitor_flipkart_price) : null,
      stock: Number(v.stock),
      ram: v.ram || null,
      rom: v.rom || null,
      color: v.color || null,
      short_description: v.short_description || null,
      description: v.description || null,
      key_features: keyFeatures,
      is_featured: v.is_featured ?? false,
      is_deal_of_day: v.is_deal_of_day ?? false
    };

    if (this.editingId()) {
      const { error } = await this.productSvc.updateProduct(this.editingId()!, payload);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Product updated');
    } else {
      const { error } = await this.productSvc.createProduct(payload);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Product created');
    }

    this.saving.set(false);
    this.cancelForm();
    await this.ngOnInit();
  }

  async deleteProduct(id: string): Promise<void> {
    if (!confirm('Delete this product?')) return;
    const { error } = await this.productSvc.deleteProduct(id);
    if (error) { this.toast.error(error); return; }
    this.products.update(list => list.filter(p => p.id !== id));
    this.toast.success('Product deleted');
  }
}
