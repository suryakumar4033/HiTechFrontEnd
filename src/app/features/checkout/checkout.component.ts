import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Address } from '../../core/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DecimalPipe],
  template: `
    <div class="container my-4">
      <h4 class="fw-bold mb-4"><i class="bi bi-bag-check me-2 text-primary"></i>Checkout</h4>

      <div class="row g-4">
        <!-- Left -->
        <div class="col-lg-7">
          <!-- Delivery Type -->
          <div class="card border-0 shadow-sm mb-3">
            <div class="card-body">
              <h6 class="fw-bold mb-3">Delivery Option</h6>
              <div class="row g-2">
                <div class="col-6">
                  <div class="border rounded p-3 text-center card-hoverable"
                    [class.border-primary]="deliveryType() === 'delivery'"
                    [class.bg-primary]="deliveryType() === 'delivery'"
                    [class.bg-opacity-10]="deliveryType() === 'delivery'"
                    (click)="deliveryType.set('delivery')">
                    <i class="bi bi-truck fs-4 text-primary"></i>
                    <div class="small fw-semibold mt-1">Home Delivery</div>
                    <div class="text-muted" style="font-size:11px;">{{ cart.total() > 5000 ? 'FREE' : '₹99' }}</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="border rounded p-3 text-center card-hoverable"
                    [class.border-primary]="deliveryType() === 'pickup'"
                    [class.bg-primary]="deliveryType() === 'pickup'"
                    [class.bg-opacity-10]="deliveryType() === 'pickup'"
                    (click)="deliveryType.set('pickup')">
                    <i class="bi bi-shop fs-4 text-primary"></i>
                    <div class="small fw-semibold mt-1">Store Pickup</div>
                    <div class="text-muted" style="font-size:11px;">FREE</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Address -->
          @if (deliveryType() === 'delivery') {
            <div class="card border-0 shadow-sm mb-3">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h6 class="fw-bold mb-0">Delivery Address</h6>
                  <button class="btn btn-link btn-sm p-0" (click)="showAddressForm.set(!showAddressForm())">
                    <i class="bi bi-plus me-1"></i>Add New
                  </button>
                </div>

                @if (showAddressForm()) {
                  <form [formGroup]="addressForm" class="mb-3 border rounded p-3 bg-light">
                    <div class="row g-2">
                      <div class="col-md-6">
                        <input class="form-control form-control-sm" formControlName="name" placeholder="Full Name *">
                      </div>
                      <div class="col-md-6">
                        <input class="form-control form-control-sm" formControlName="phone" placeholder="Phone *">
                      </div>
                      <div class="col-12">
                        <input class="form-control form-control-sm" formControlName="line1" placeholder="Address Line 1 *">
                      </div>
                      <div class="col-12">
                        <input class="form-control form-control-sm" formControlName="line2" placeholder="Address Line 2 (optional)">
                      </div>
                      <div class="col-md-4">
                        <input class="form-control form-control-sm" formControlName="city" placeholder="City *">
                      </div>
                      <div class="col-md-4">
                        <input class="form-control form-control-sm" formControlName="state" placeholder="State *">
                      </div>
                      <div class="col-md-4">
                        <input class="form-control form-control-sm" formControlName="pincode" placeholder="Pincode *">
                      </div>
                      <div class="col-12">
                        <button class="btn btn-primary btn-sm" (click)="saveAddress()" [disabled]="savingAddress()">
                          Save & Select
                        </button>
                      </div>
                    </div>
                  </form>
                }

                @for (addr of addresses(); track addr.id) {
                  <div class="border rounded p-3 mb-2 card-hoverable"
                    [class.border-primary]="selectedAddressId() === addr.id"
                    (click)="selectedAddressId.set(addr.id)">
                    <div class="d-flex align-items-start gap-2">
                      <i class="bi mt-1" [class.bi-record-circle-fill]="selectedAddressId() === addr.id" [class.bi-circle]="selectedAddressId() !== addr.id" class="text-primary"></i>
                      <div>
                        <div class="fw-semibold small">{{ addr.name }} · {{ addr.phone }}</div>
                        <div class="text-muted small">{{ addr.line1 }}{{ addr.line2 ? ', ' + addr.line2 : '' }}, {{ addr.city }}, {{ addr.state }} - {{ addr.pincode }}</div>
                      </div>
                    </div>
                  </div>
                }

                @if (addresses().length === 0 && !showAddressForm()) {
                  <p class="text-muted small">No saved addresses. Add one above.</p>
                }
              </div>
            </div>
          }

          <!-- Payment -->
          <div class="card border-0 shadow-sm mb-3">
            <div class="card-body">
              <h6 class="fw-bold mb-3">Payment Method</h6>
              <div class="d-flex flex-column gap-2">
                @for (pm of paymentModes; track pm.value) {
                  <div class="border rounded p-3 card-hoverable"
                    [class.border-primary]="paymentMode() === pm.value"
                    [class.bg-primary]="paymentMode() === pm.value"
                    [class.bg-opacity-10]="paymentMode() === pm.value"
                    (click)="paymentMode.set(pm.value)">
                    <div class="d-flex align-items-center gap-3">
                      <i class="bi fs-5 text-primary" [class]="'bi-' + pm.icon"></i>
                      <div>
                        <div class="fw-semibold small">{{ pm.label }}</div>
                        <div class="text-muted" style="font-size:11px;">{{ pm.desc }}</div>
                      </div>
                    </div>
                  </div>
                }
              </div>

              @if (paymentMode() === 'upi' || paymentMode() === 'bank_transfer') {
                <div class="mt-3 p-3 bg-light rounded">
                  <div class="fw-semibold small mb-2">
                    {{ paymentMode() === 'upi' ? 'UPI Details' : 'Bank Transfer Details' }}
                  </div>
                  @if (paymentMode() === 'upi') {
                    <div class="small">UPI ID: <strong>mobizone&#64;upi</strong></div>
                  } @else {
                    <div class="small mb-1">Account: <strong>1234567890</strong></div>
                    <div class="small mb-1">IFSC: <strong>HDFC0001234</strong></div>
                    <div class="small">Bank: <strong>HDFC Bank</strong></div>
                  }
                  <div class="mt-2">
                    <label class="small fw-semibold">Enter Transaction/Reference ID *</label>
                    <input class="form-control form-control-sm mt-1" [(ngModel)]="paymentRef" [ngModelOptions]="{standalone: true}" placeholder="Enter reference ID after payment">
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Notes -->
          <div class="card border-0 shadow-sm mb-3">
            <div class="card-body">
              <h6 class="fw-bold mb-2">Order Notes (Optional)</h6>
              <textarea class="form-control form-control-sm" rows="2" [(ngModel)]="orderNotes" [ngModelOptions]="{standalone: true}" placeholder="Any special instructions..."></textarea>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm sticky-top" style="top: 80px;">
            <div class="card-body">
              <h6 class="fw-bold mb-3">Order Summary</h6>

              @for (item of cart.items(); track item.id) {
                <div class="d-flex gap-2 mb-2 align-items-center">
                  <img [src]="item.product?.images?.[0]?.url ?? fallbackImg" style="width:40px;height:40px;object-fit:contain;border-radius:4px;background:#f8f9fa;padding:4px;" (error)="onImgError($event)">
                  <div class="flex-grow-1 min-w-0">
                    <div class="small text-truncate">{{ item.product?.name }}</div>
                    <div class="text-muted" style="font-size:11px;">Qty: {{ item.quantity }}</div>
                  </div>
                  <div class="fw-semibold small">&#8377;{{ ((item.product?.our_price ?? 0) * item.quantity) | number:'1.0-0' }}</div>
                </div>
              }

              <hr>
              <div class="d-flex justify-content-between small mb-1">
                <span>Subtotal</span><span>&#8377;{{ cart.total() | number:'1.0-0' }}</span>
              </div>
              <div class="d-flex justify-content-between small mb-2">
                <span>Delivery</span>
                <span [class.text-success]="deliveryFee === 0">{{ deliveryFee === 0 ? 'FREE' : '₹' + deliveryFee }}</span>
              </div>
              <hr>
              <div class="d-flex justify-content-between fw-bold mb-4">
                <span>Total</span>
                <span>&#8377;{{ (cart.total() + deliveryFee) | number:'1.0-0' }}</span>
              </div>

              <button class="btn btn-primary w-100 btn-lg" (click)="placeOrder()" [disabled]="placing()">
                @if (placing()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>
                }
                <i class="bi bi-bag-check me-2"></i>Place Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CheckoutComponent implements OnInit {
  private fb = inject(FormBuilder);
  cart = inject(CartService);
  private orderSvc = inject(OrderService);
  auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  addresses = signal<Address[]>([]);
  selectedAddressId = signal<string | null>(null);
  deliveryType = signal<'delivery' | 'pickup'>('delivery');
  paymentMode = signal<'cod' | 'upi' | 'bank_transfer'>('cod');
  paymentRef = '';
  orderNotes = '';
  placing = signal(false);
  showAddressForm = signal(false);
  savingAddress = signal(false);

  readonly fallbackImg = 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400';

  paymentModes = [
    { value: 'cod' as const, label: 'Cash on Delivery', icon: 'cash-coin', desc: 'Pay when you receive' },
    { value: 'upi' as const, label: 'UPI Transfer', icon: 'phone', desc: 'Pay via UPI and enter reference' },
    { value: 'bank_transfer' as const, label: 'Bank Transfer', icon: 'bank', desc: 'NEFT/IMPS and enter reference' }
  ];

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

  get deliveryFee(): number {
    return this.deliveryType() === 'pickup' ? 0 : (this.cart.total() > 5000 ? 0 : 99);
  }

  async ngOnInit(): Promise<void> {
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return;
    }
    if (this.cart.items().length === 0) await this.cart.loadCart();
    if (this.cart.items().length === 0) {
      this.router.navigate(['/cart']);
      return;
    }
    this.addresses.set(await this.orderSvc.getAddresses());
    const def = this.addresses().find(a => a.is_default);
    if (def) this.selectedAddressId.set(def.id);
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
      this.selectedAddressId.set(data.id);
      this.showAddressForm.set(false);
    }
  }

  async placeOrder(): Promise<void> {
    if (this.deliveryType() === 'delivery' && !this.selectedAddressId()) {
      this.toast.error('Please select a delivery address');
      return;
    }
    if ((this.paymentMode() === 'upi' || this.paymentMode() === 'bank_transfer') && !this.paymentRef.trim()) {
      this.toast.error('Please enter payment reference ID');
      return;
    }

    this.placing.set(true);
    const { orderId, error } = await this.orderSvc.placeOrder({
      addressId: this.deliveryType() === 'delivery' ? this.selectedAddressId() : null,
      deliveryType: this.deliveryType(),
      paymentMode: this.paymentMode(),
      paymentReference: this.paymentRef || undefined,
      notes: this.orderNotes || undefined
    });

    this.placing.set(false);
    if (error) { this.toast.error(error); return; }
    this.router.navigate(['/order-confirmation', orderId]);
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImg;
  }
}
