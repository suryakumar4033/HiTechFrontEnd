import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Address } from '../../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div>
      <h5 class="fw-bold mb-4">My Profile</h5>

      <!-- Profile Form -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-body">
          <h6 class="fw-semibold mb-3">Personal Information</h6>
          <form [formGroup]="profileForm" (ngSubmit)="updateProfile()">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small">Full Name</label>
                <input class="form-control" formControlName="full_name">
              </div>
              <div class="col-md-6">
                <label class="form-label small">Email</label>
                <input class="form-control" formControlName="email" readonly>
              </div>
              <div class="col-md-6">
                <label class="form-label small">Phone</label>
                <input class="form-control" formControlName="phone" placeholder="+91 9876543210">
              </div>
            </div>
            <div class="mt-3">
              <button type="submit" class="btn btn-primary" [disabled]="savingProfile()">
                @if (savingProfile()) { <span class="spinner-border spinner-border-sm me-2"></span> }
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Addresses -->
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-semibold mb-0">Saved Addresses</h6>
            <button class="btn btn-outline-primary btn-sm" (click)="showAddForm.set(!showAddForm())">
              <i class="bi bi-plus me-1"></i>Add Address
            </button>
          </div>

          @if (showAddForm()) {
            <form [formGroup]="addressForm" class="border rounded p-3 bg-light mb-3">
              <div class="row g-2">
                <div class="col-md-6"><input class="form-control form-control-sm" formControlName="name" placeholder="Full Name *"></div>
                <div class="col-md-6"><input class="form-control form-control-sm" formControlName="phone" placeholder="Phone *"></div>
                <div class="col-12"><input class="form-control form-control-sm" formControlName="line1" placeholder="Address Line 1 *"></div>
                <div class="col-12"><input class="form-control form-control-sm" formControlName="line2" placeholder="Line 2 (optional)"></div>
                <div class="col-md-4"><input class="form-control form-control-sm" formControlName="city" placeholder="City *"></div>
                <div class="col-md-4"><input class="form-control form-control-sm" formControlName="state" placeholder="State *"></div>
                <div class="col-md-4"><input class="form-control form-control-sm" formControlName="pincode" placeholder="Pincode *"></div>
                <div class="col-12">
                  <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="isDefault" formControlName="is_default">
                    <label class="form-check-label small" for="isDefault">Set as default</label>
                  </div>
                </div>
                <div class="col-12 d-flex gap-2">
                  <button type="button" class="btn btn-primary btn-sm" (click)="saveAddress()" [disabled]="savingAddress()">Save</button>
                  <button type="button" class="btn btn-outline-secondary btn-sm" (click)="showAddForm.set(false)">Cancel</button>
                </div>
              </div>
            </form>
          }

          @for (addr of addresses(); track addr.id) {
            <div class="border rounded p-3 mb-2">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="fw-semibold small">{{ addr.name }} · {{ addr.phone }}</div>
                  <div class="text-muted small">{{ addr.line1 }}{{ addr.line2 ? ', ' + addr.line2 : '' }}, {{ addr.city }}, {{ addr.state }} - {{ addr.pincode }}</div>
                  @if (addr.is_default) {
                    <span class="badge bg-success-subtle text-success mt-1" style="font-size:10px;">Default</span>
                  }
                </div>
                <button class="btn btn-link btn-sm text-danger p-0" (click)="deleteAddress(addr.id)">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          }

          @if (addresses().length === 0 && !showAddForm()) {
            <p class="text-muted small">No saved addresses.</p>
          }
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  auth = inject(AuthService);
  private orderSvc = inject(OrderService);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  addresses = signal<Address[]>([]);
  savingProfile = signal(false);
  savingAddress = signal(false);
  showAddForm = signal(false);

  profileForm = this.fb.group({
    full_name: [''],
    email: [''],
    phone: ['']
  });

  addressForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    line1: ['', Validators.required],
    line2: [''],
    city: ['', Validators.required],
    state: ['', Validators.required],
    pincode: ['', Validators.required],
    is_default: [false]
  });

  async ngOnInit(): Promise<void> {
    const p = this.auth.currentProfile();
    if (p) {
      this.profileForm.patchValue({ full_name: p.full_name ?? '', email: p.email, phone: p.phone ?? '' });
    }
    this.addresses.set(await this.orderSvc.getAddresses());
  }

  async updateProfile(): Promise<void> {
    this.savingProfile.set(true);
    const v = this.profileForm.value;
    try {
      await this.api.put('profile', { full_name: v.full_name, phone: v.phone });
      await this.auth.refreshProfile();
      this.toast.success('Profile updated');
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update profile';
      this.toast.error(msg);
    }
    this.savingProfile.set(false);
  }

  async saveAddress(): Promise<void> {
    if (this.addressForm.invalid) return;
    this.savingAddress.set(true);
    const v = this.addressForm.value;
    const { data, error } = await this.orderSvc.createAddress({
      name: v.name!,
      phone: v.phone!,
      line1: v.line1!,
      line2: v.line2 ?? null,
      city: v.city!,
      state: v.state!,
      pincode: v.pincode!,
      is_default: v.is_default ?? false
    });
    this.savingAddress.set(false);
    if (error) { this.toast.error(error); return; }
    if (data) {
      this.addresses.update(list => [...list, data]);
      this.addressForm.reset();
      this.showAddForm.set(false);
      this.toast.success('Address saved');
    }
  }

  async deleteAddress(id: string): Promise<void> {
    const { error } = await this.orderSvc.deleteAddress(id);
    if (error) { this.toast.error(error); return; }
    this.addresses.update(list => list.filter(a => a.id !== id));
    this.toast.success('Address removed');
  }
}
