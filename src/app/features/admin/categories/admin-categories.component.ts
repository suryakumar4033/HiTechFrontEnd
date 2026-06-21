import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { Category } from '../../../core/models';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="fw-bold mb-0">Categories</h4>
        <button class="btn btn-primary btn-sm" (click)="openForm()">
          <i class="bi bi-plus me-1"></i>Add Category
        </button>
      </div>

      @if (showForm()) {
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h6 class="fw-bold mb-3">{{ editingId() ? 'Edit Category' : 'New Category' }}</h6>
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
                  <label class="form-label small">Icon (Bootstrap Icons name)</label>
                  <input class="form-control form-control-sm" formControlName="icon" placeholder="e.g. phone">
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Sort Order</label>
                  <input type="number" class="form-control form-control-sm" formControlName="sort_order">
                </div>
                <div class="col-12">
                  <label class="form-label small">Description</label>
                  <input class="form-control form-control-sm" formControlName="description">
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
                <th class="small">Category</th>
                <th class="small">Slug</th>
                <th class="small">Sort</th>
                <th class="small">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (cat of categories(); track cat.id) {
                <tr>
                  <td class="small">
                    <i class="bi me-2 text-primary" [class]="'bi-' + (cat.icon ?? 'folder')"></i>
                    {{ cat.name }}
                  </td>
                  <td class="small text-muted">{{ cat.slug }}</td>
                  <td class="small">{{ cat.sort_order }}</td>
                  <td>
                    <div class="d-flex gap-1">
                      <button class="btn btn-outline-primary btn-sm" (click)="editCat(cat)"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-outline-danger btn-sm" (click)="deleteCat(cat.id)"><i class="bi bi-trash"></i></button>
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
export class AdminCategoriesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productSvc = inject(ProductService);
  private toast = inject(ToastService);

  categories = signal<Category[]>([]);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    icon: [''],
    description: [''],
    sort_order: [0]
  });

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.productSvc.getCategories());
  }

  openForm(): void {
    this.editingId.set(null);
    this.form.reset({ sort_order: 0 });
    this.showForm.set(true);
  }

  editCat(cat: Category): void {
    this.editingId.set(cat.id);
    this.form.patchValue(cat);
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value as Partial<Category>;
    if (this.editingId()) {
      const { error } = await this.productSvc.updateCategory(this.editingId()!, v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Category updated');
    } else {
      const { error } = await this.productSvc.createCategory(v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Category created');
    }
    this.saving.set(false);
    this.cancelForm();
    this.categories.set(await this.productSvc.getCategories());
  }

  async deleteCat(id: string): Promise<void> {
    if (!confirm('Delete this category?')) return;
    const { error } = await this.productSvc.deleteCategory(id);
    if (error) { this.toast.error(error); return; }
    this.categories.update(list => list.filter(c => c.id !== id));
    this.toast.success('Category deleted');
  }
}
