import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ServiceRequestService } from '../../core/services/service-request.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ServiceType, Address } from '../../core/models';

@Component({
  selector: 'app-service',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container my-4">
      <!-- Hero -->
      <div class="bg-success text-white rounded-3 p-4 mb-4">
        <div class="row align-items-center">
          <div class="col-md-8">
            <h2 class="fw-bold mb-2"><i class="bi bi-tools me-2"></i>Doorstep Mobile Repair</h2>
            <p class="mb-0 opacity-75">Book a certified technician to come to your location. Screen replacement, battery, charging port & more.</p>
          </div>
          <div class="col-md-4 text-md-end mt-3 mt-md-0">
            <div class="badge bg-white text-success fs-6 px-3 py-2">Starting from ₹199</div>
          </div>
        </div>
      </div>

      @if (step() < 4) {
        <!-- Step Indicator -->
        <div class="step-indicator mb-4">
          @for (s of steps; track s.n) {
            <div class="step" [class.active]="step() === s.n" [class.completed]="step() > s.n">
              <div class="step-circle">
                @if (step() > s.n) { <i class="bi bi-check"></i> } @else { {{ s.n }} }
              </div>
              <div class="step-label">{{ s.label }}</div>
            </div>
          }
        </div>
      }

      <!-- Step 1: Device Info -->
      @if (step() === 1) {
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Select Your Device & Issue</h5>
            <form [formGroup]="deviceForm">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Phone Brand *</label>
                  <select class="form-select" formControlName="brand">
                    <option value="">Select brand</option>
                    @for (b of mobileBrands; track b) {
                      <option [value]="b">{{ b }}</option>
                    }
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Model *</label>
                  <input type="text" class="form-control" formControlName="model" placeholder="e.g. Samsung Galaxy S23">
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Select Service Type *</label>
                  <div class="row g-2">
                    @for (st of serviceTypes(); track st.id) {
                      <div class="col-md-4">
                        <div class="border rounded p-3 cursor-pointer card-hoverable h-100"
                          [class.border-success]="deviceForm.get('serviceTypeId')?.value === st.id"
                          [class.bg-success]="deviceForm.get('serviceTypeId')?.value === st.id"
                          [class.bg-opacity-10]="deviceForm.get('serviceTypeId')?.value === st.id"
                          (click)="deviceForm.patchValue({serviceTypeId: st.id, estimatedPrice: st.base_price})">
                          <div class="fw-semibold small">{{ st.name }}</div>
                          <div class="text-muted" style="font-size:11px;">{{ st.description }}</div>
                          <div class="fw-bold text-success mt-1">₹{{ st.base_price }}+</div>
                          @if (st.is_onsite_eligible) {
                            <span class="badge bg-success-subtle text-success" style="font-size:10px;">Doorstep Available</span>
                          } @else {
                            <span class="badge bg-warning-subtle text-warning" style="font-size:10px;">Service Center</span>
                          }
                        </div>
                      </div>
                    }
                  </div>
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Describe the Issue</label>
                  <textarea class="form-control" formControlName="issueDescription" rows="3" placeholder="Describe what's wrong with your phone..."></textarea>
                </div>
              </div>
              <div class="mt-4 d-flex justify-content-end">
                <button class="btn btn-success px-5" (click)="nextStep()" [disabled]="!deviceForm.get('brand')?.value || !deviceForm.get('model')?.value || !deviceForm.get('serviceTypeId')?.value">
                  Next: Schedule <i class="bi bi-arrow-right ms-2"></i>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Step 2: Schedule -->
      @if (step() === 2) {
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Choose Date & Time</h5>
            <form [formGroup]="scheduleForm">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Preferred Date *</label>
                  <input type="date" class="form-control" formControlName="date" [min]="minDate">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Time Slot *</label>
                  <div class="row g-2">
                    @for (slot of timeSlots; track slot) {
                      <div class="col-6">
                        <div class="border rounded p-2 text-center small card-hoverable"
                          [class.border-success]="scheduleForm.get('slot')?.value === slot"
                          [class.bg-success]="scheduleForm.get('slot')?.value === slot"
                          [class.text-white]="scheduleForm.get('slot')?.value === slot"
                          (click)="scheduleForm.patchValue({slot})">
                          {{ slot }}
                        </div>
                      </div>
                    }
                  </div>
                </div>
              </div>
              <div class="d-flex gap-2 justify-content-between mt-4">
                <button class="btn btn-outline-secondary" (click)="prevStep()">
                  <i class="bi bi-arrow-left me-2"></i>Back
                </button>
                <button class="btn btn-success px-5" (click)="nextStep()" [disabled]="!scheduleForm.get('date')?.value || !scheduleForm.get('slot')?.value">
                  Next: Address <i class="bi bi-arrow-right ms-2"></i>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Step 3: Address -->
      @if (step() === 3) {
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Service Address</h5>

            @if (!auth.isLoggedIn) {
              <div class="alert alert-info">
                <i class="bi bi-info-circle me-2"></i>
                Please <a routerLink="/auth/login">login</a> to book a service.
              </div>
            } @else {
              @if (addresses().length > 0) {
                <div class="mb-3">
                  <label class="form-label small fw-semibold">Select Saved Address</label>
                  @for (addr of addresses(); track addr.id) {
                    <div class="border rounded p-3 mb-2 card-hoverable"
                      [class.border-success]="selectedAddressId() === addr.id"
                      (click)="selectedAddressId.set(addr.id)">
                      <div class="fw-semibold small">{{ addr.name }} · {{ addr.phone }}</div>
                      <div class="text-muted small">{{ addr.line1 }}, {{ addr.city }}, {{ addr.state }} - {{ addr.pincode }}</div>
                    </div>
                  }
                </div>
              } @else {
                <div class="alert alert-warning small">
                  No saved addresses. Please add one in your account.
                  <a routerLink="/account/profile" class="ms-2">Add Address</a>
                </div>
              }

              <div class="d-flex gap-2 justify-content-between mt-4">
                <button class="btn btn-outline-secondary" (click)="prevStep()">
                  <i class="bi bi-arrow-left me-2"></i>Back
                </button>
                <button class="btn btn-success px-5" (click)="submitRequest()" [disabled]="!selectedAddressId() || submitting()">
                  @if (submitting()) {
                    <span class="spinner-border spinner-border-sm me-2"></span>
                  }
                  Confirm Booking <i class="bi bi-check ms-2"></i>
                </button>
              </div>
            }
          </div>
        </div>
      }

      <!-- Step 4: Confirmation -->
      @if (step() === 4) {
        <div class="text-center py-5">
          <div class="text-success mb-3" style="font-size:64px;"><i class="bi bi-check-circle-fill"></i></div>
          <h3 class="fw-bold mb-2">Booking Confirmed!</h3>
          <p class="text-muted mb-1">Your service request has been booked.</p>
          <p class="fw-semibold text-primary mb-4">Request: {{ requestNumber() }}</p>
          <div class="card border-0 shadow-sm d-inline-block text-start p-4 mb-4" style="min-width:300px;">
            <div class="mb-2"><span class="text-muted small">Device:</span> <strong>{{ deviceForm.get('brand')?.value }} {{ deviceForm.get('model')?.value }}</strong></div>
            <div class="mb-2"><span class="text-muted small">Service:</span> <strong>{{ selectedServiceName() }}</strong></div>
            <div class="mb-2"><span class="text-muted small">Date:</span> <strong>{{ scheduleForm.get('date')?.value }}</strong></div>
            <div><span class="text-muted small">Slot:</span> <strong>{{ scheduleForm.get('slot')?.value }}</strong></div>
          </div>
          <div class="d-flex gap-3 justify-content-center">
            <a routerLink="/account/services" class="btn btn-success">Track Request</a>
            <a routerLink="/" class="btn btn-outline-secondary">Back to Home</a>
          </div>
        </div>
      }

      <!-- Why Choose Us -->
      @if (step() === 1) {
        <section class="mt-5">
          <h5 class="fw-bold mb-3">Why Choose Our Repair Service?</h5>
          <div class="row g-3">
            @for (reason of reasons; track reason.title) {
              <div class="col-md-4">
                <div class="d-flex gap-3 p-3 bg-white rounded border">
                  <i class="bi fs-4 text-success flex-shrink-0" [class]="'bi-' + reason.icon"></i>
                  <div>
                    <div class="fw-semibold small">{{ reason.title }}</div>
                    <div class="text-muted" style="font-size:12px;">{{ reason.desc }}</div>
                  </div>
                </div>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `
})
export class ServiceComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svcSvc = inject(ServiceRequestService);
  private orderSvc = inject(OrderService);
  auth = inject(AuthService);
  private toast = inject(ToastService);

  step = signal(1);
  serviceTypes = signal<ServiceType[]>([]);
  addresses = signal<Address[]>([]);
  selectedAddressId = signal<string | null>(null);
  submitting = signal(false);
  requestNumber = signal('');

  deviceForm = this.fb.group({
    brand: ['', Validators.required],
    model: ['', Validators.required],
    serviceTypeId: ['', Validators.required],
    issueDescription: [''],
    estimatedPrice: [0]
  });

  scheduleForm = this.fb.group({
    date: ['', Validators.required],
    slot: ['', Validators.required]
  });

  steps = [
    { n: 1, label: 'Device' },
    { n: 2, label: 'Schedule' },
    { n: 3, label: 'Address' },
    { n: 4, label: 'Done' }
  ];

  mobileBrands = ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Realme', 'Vivo', 'OPPO', 'Google', 'Other'];

  timeSlots = ['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM'];

  reasons = [
    { icon: 'patch-check', title: 'Certified Technicians', desc: 'All technicians are trained and verified' },
    { icon: 'shield-check', title: '90-Day Warranty', desc: 'Warranty on all repair services' },
    { icon: 'house', title: 'At Your Doorstep', desc: 'No need to visit a service center' },
    { icon: 'currency-rupee', title: 'Transparent Pricing', desc: 'No hidden charges, upfront quotes' },
    { icon: 'geo-alt', title: 'Service Center Pickup', desc: 'We pick up and drop if needed' },
    { icon: 'clock', title: 'Quick Turnaround', desc: 'Most repairs done same day' }
  ];

  get minDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }

  get selectedServiceName(): () => string {
    return () => {
      const id = this.deviceForm.get('serviceTypeId')?.value;
      return this.serviceTypes().find(s => s.id === id)?.name ?? '';
    };
  }

  async ngOnInit(): Promise<void> {
    this.serviceTypes.set(await this.svcSvc.getServiceTypes());
    if (this.auth.isLoggedIn) {
      this.addresses.set(await this.orderSvc.getAddresses());
      const def = this.addresses().find(a => a.is_default);
      if (def) this.selectedAddressId.set(def.id);
    }
  }

  nextStep(): void {
    this.step.update(s => s + 1);
  }

  prevStep(): void {
    this.step.update(s => s - 1);
  }

  async submitRequest(): Promise<void> {
    if (!this.auth.isLoggedIn) return;
    this.submitting.set(true);

    const { requestId, error } = await this.svcSvc.createRequest({
      brand: this.deviceForm.value.brand!,
      model: this.deviceForm.value.model!,
      serviceTypeId: this.deviceForm.value.serviceTypeId!,
      issueDescription: this.deviceForm.value.issueDescription ?? '',
      scheduledDate: this.scheduleForm.value.date!,
      scheduledSlot: this.scheduleForm.value.slot!,
      addressId: this.selectedAddressId()!,
      estimatedPrice: this.deviceForm.value.estimatedPrice ?? 0
    });

    this.submitting.set(false);
    if (error) {
      this.toast.error(error);
      return;
    }

    this.requestNumber.set('SRV-' + (requestId ?? '').substring(0, 8).toUpperCase());
    this.step.set(4);
  }
}
