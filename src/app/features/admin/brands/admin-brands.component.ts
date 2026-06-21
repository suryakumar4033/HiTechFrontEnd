import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { Brand } from '../../../core/models';

@Component({
  selector: 'app-admin-brands',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="fw-bold mb-0">Brands</h4>
        <button class="btn btn-primary btn-sm" (click)="openForm()">
          <i class="bi bi-plus me-1"></i>Add Brand
        </button>
      </div>

      @if (showForm()) {
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h6 class="fw-bold mb-3">{{ editingId() ? 'Edit Brand' : 'New Brand' }}</h6>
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
                  <label class="form-label small">Logo URL</label>
                  <input class="form-control form-control-sm" formControlName="logo_url">
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Sort Order</label>
                  <input type="number" class="form-control form-control-sm" formControlName="sort_order">
                </div>
              </div>
              <div class="mt-3 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="saving()">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  Save
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="cancelForm()">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      }

      <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th class="small">Brand</th>
                <th class="small">Slug</th>
                <th class="small">Sort</th>
                <th class="small">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (brand of brands(); track brand.id) {
                <tr>
                  <td class="small fw-semibold">{{ brand.name }}</td>
                  <td class="small text-muted">{{ brand.slug }}</td>
                  <td class="small">{{ brand.sort_order }}</td>
                  <td>
                    <div class="d-flex gap-1">
                      <button class="btn btn-outline-primary btn-sm" (click)="editBrand(brand)"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-outline-danger btn-sm" (click)="deleteBrand(brand.id)"><i class="bi bi-trash"></i></button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminBrandsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productSvc = inject(ProductService);
  private toast = inject(ToastService);

  brands = signal<Brand[]>([]);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    logo_url: [''],
    sort_order: [0]
  });

  async ngOnInit(): Promise<void> {
    this.brands.set(await this.productSvc.getBrands());
  }

  openForm(): void {
    this.editingId.set(null);
    this.form.reset({ sort_order: 0 });
    this.showForm.set(true);
  }

  editBrand(brand: Brand): void {
    this.editingId.set(brand.id);
    this.form.patchValue(brand);
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value as Partial<Brand>;
    if (this.editingId()) {
      const { error } = await this.productSvc.updateBrand(this.editingId()!, v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Brand updated');
    } else {
      const { error } = await this.productSvc.createBrand(v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Brand created');
    }
    this.saving.set(false);
    this.cancelForm();
    this.brands.set(await this.productSvc.getBrands());
  }

  async deleteBrand(id: string): Promise<void> {
    if (!confirm('Delete this brand?')) return;
    const { error } = await this.productSvc.deleteBrand(id);
    if (error) { this.toast.error(error); return; }
    this.brands.update(list => list.filter(b => b.id !== id));
    this.toast.success('Brand deleted');
  }
}
