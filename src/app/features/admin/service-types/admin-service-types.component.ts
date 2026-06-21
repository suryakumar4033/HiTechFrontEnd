import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceRequestService } from '../../../core/services/service-request.service';
import { ToastService } from '../../../core/services/toast.service';
import { ServiceType } from '../../../core/models';

@Component({
  selector: 'app-admin-service-types',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="fw-bold mb-0">Service Types</h4>
        <button class="btn btn-primary btn-sm" (click)="openForm()">
          <i class="bi bi-plus me-1"></i>Add Service Type
        </button>
      </div>

      @if (showForm()) {
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h6 class="fw-bold mb-3">{{ editingId() ? 'Edit' : 'New' }} Service Type</h6>
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small">Name *</label>
                  <input class="form-control form-control-sm" formControlName="name">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Base Price (₹) *</label>
                  <input type="number" class="form-control form-control-sm" formControlName="base_price">
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Category</label>
                  <select class="form-select form-select-sm" formControlName="category">
                    <option value="repair">Repair</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="diagnosis">Diagnosis</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label small">Description</label>
                  <input class="form-control form-control-sm" formControlName="description">
                </div>
                <div class="col-md-6">
                  <div class="form-check mt-2">
                    <input class="form-check-input" type="checkbox" formControlName="is_onsite_eligible" id="onsite">
                    <label class="form-check-label small" for="onsite">Doorstep/Onsite Eligible</label>
                  </div>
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
                <th class="small">Service</th>
                <th class="small">Category</th>
                <th class="small">Base Price</th>
                <th class="small">Onsite</th>
                <th class="small">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (st of serviceTypes(); track st.id) {
                <tr>
                  <td>
                    <div class="small fw-semibold">{{ st.name }}</div>
                    <div class="text-muted" style="font-size:11px;">{{ st.description }}</div>
                  </td>
                  <td><span class="badge bg-secondary-subtle text-secondary text-capitalize" style="font-size:10px;">{{ st.category }}</span></td>
                  <td class="small fw-bold">&#8377;{{ st.base_price }}</td>
                  <td>
                    @if (st.is_onsite_eligible) {
                      <span class="badge bg-success-subtle text-success" style="font-size:10px;">Yes</span>
                    } @else {
                      <span class="badge bg-warning-subtle text-warning" style="font-size:10px;">No</span>
                    }
                  </td>
                  <td>
                    <button class="btn btn-outline-primary btn-sm" (click)="editSt(st)"><i class="bi bi-pencil"></i></button>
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
export class AdminServiceTypesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svcSvc = inject(ServiceRequestService);
  private toast = inject(ToastService);

  serviceTypes = signal<ServiceType[]>([]);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    base_price: [0, Validators.required],
    category: ['repair'],
    is_onsite_eligible: [true]
  });

  async ngOnInit(): Promise<void> {
    this.serviceTypes.set(await this.svcSvc.getAllServiceTypes());
  }

  openForm(): void {
    this.editingId.set(null);
    this.form.reset({ category: 'repair', is_onsite_eligible: true, base_price: 0 });
    this.showForm.set(true);
  }

  editSt(st: ServiceType): void {
    this.editingId.set(st.id);
    this.form.patchValue(st);
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value as Partial<ServiceType>;
    if (this.editingId()) {
      const { error } = await this.svcSvc.updateServiceType(this.editingId()!, v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Service type updated');
    } else {
      const { error } = await this.svcSvc.createServiceType(v);
      if (error) { this.toast.error(error); this.saving.set(false); return; }
      this.toast.success('Service type created');
    }
    this.saving.set(false);
    this.cancelForm();
    this.serviceTypes.set(await this.svcSvc.getAllServiceTypes());
  }
}
