import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    @if (loading()) {
      <div class="text-center py-4"><div class="spinner-border text-primary"></div></div>
    } @else if (!order()) {
      <div class="text-center"><p class="text-muted">Order not found.</p></div>
    } @else {
      <div>
        <div class="d-flex align-items-center gap-3 mb-4">
          <a routerLink="/account/orders" class="btn btn-outline-secondary btn-sm">
            <i class="bi bi-arrow-left"></i>
          </a>
          <h5 class="fw-bold mb-0">{{ order()!.order_number }}</h5>
          <span class="badge ms-auto text-capitalize" [class]="'badge-' + order()!.status">{{ order()!.status }}</span>
        </div>

        <!-- Status Timeline -->
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h6 class="fw-semibold mb-3">Order Status</h6>
            <div class="timeline">
              @for (step of statusSteps; track step.status) {
                <div class="timeline-item" [class.completed]="isCompleted(step.status)" [class.active]="order()!.status === step.status">
                  <div class="fw-semibold small">{{ step.label }}</div>
                  <div class="text-muted" style="font-size:11px;">{{ step.desc }}</div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Items -->
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h6 class="fw-semibold mb-3">Order Items</h6>
            @for (item of order()!.items; track item.id) {
              <div class="d-flex justify-content-between align-items-center small mb-2">
                <div>
                  <div class="fw-semibold">{{ item.product_name }}</div>
                  <div class="text-muted">Qty: {{ item.quantity }} × &#8377;{{ item.unit_price | number:'1.0-0' }}</div>
                </div>
                <div class="fw-bold">&#8377;{{ item.total_price | number:'1.0-0' }}</div>
              </div>
            }
            <hr>
            <div class="d-flex justify-content-between small"><span>Subtotal</span><span>&#8377;{{ order()!.subtotal | number:'1.0-0' }}</span></div>
            <div class="d-flex justify-content-between small"><span>Delivery</span><span>{{ order()!.delivery_fee === 0 ? 'FREE' : '₹' + order()!.delivery_fee }}</span></div>
            <hr>
            <div class="d-flex justify-content-between fw-bold"><span>Total</span><span>&#8377;{{ order()!.total | number:'1.0-0' }}</span></div>
          </div>
        </div>

        <!-- Address & Payment -->
        <div class="row g-3">
          @if (order()!.address) {
            <div class="col-md-6">
              <div class="card border-0 shadow-sm">
                <div class="card-body">
                  <h6 class="fw-semibold mb-2">Delivery Address</h6>
                  <div class="small">
                    <div class="fw-semibold">{{ order()!.address!.name }}</div>
                    <div class="text-muted">{{ order()!.address!.phone }}</div>
                    <div class="text-muted">{{ order()!.address!.line1 }}, {{ order()!.address!.city }}, {{ order()!.address!.state }} - {{ order()!.address!.pincode }}</div>
                  </div>
                </div>
              </div>
            </div>
          }
          <div class="col-md-6">
            <div class="card border-0 shadow-sm">
              <div class="card-body">
                <h6 class="fw-semibold mb-2">Payment Info</h6>
                <div class="small">
                  <div><span class="text-muted">Method:</span> <strong class="text-capitalize">{{ order()!.payment_mode.replace('_', ' ') }}</strong></div>
                  <div><span class="text-muted">Status:</span> <strong class="text-capitalize">{{ order()!.payment_status }}</strong></div>
                  @if (order()!.payment_reference) {
                    <div><span class="text-muted">Reference:</span> <strong>{{ order()!.payment_reference }}</strong></div>
                  }
                  <div class="mt-2"><span class="text-muted">Placed on:</span> <strong>{{ order()!.created_at | date:'dd MMM yyyy' }}</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class OrderDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderSvc = inject(OrderService);

  order = signal<Order | null>(null);
  loading = signal(true);

  statusSteps = [
    { status: 'placed', label: 'Order Placed', desc: 'Your order has been received' },
    { status: 'confirmed', label: 'Confirmed', desc: 'Order confirmed by our team' },
    { status: 'processing', label: 'Processing', desc: 'Preparing your order' },
    { status: 'shipped', label: 'Shipped', desc: 'Order dispatched for delivery' },
    { status: 'delivered', label: 'Delivered', desc: 'Order delivered successfully' }
  ];

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    this.order.set(await this.orderSvc.getOrderById(id));
    this.loading.set(false);
  }

  isCompleted(status: string): boolean {
    const order = this.order();
    if (!order) return false;
    const statuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIdx = statuses.indexOf(order.status);
    const stepIdx = statuses.indexOf(status);
    return stepIdx < currentIdx;
  }
}
