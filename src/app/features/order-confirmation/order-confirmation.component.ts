import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe, DatePipe } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  template: `
    <div class="container my-5">
      @if (loading()) {
        <div class="text-center"><div class="spinner-border text-primary"></div></div>
      } @else if (!order()) {
        <div class="text-center">
          <h5>Order not found</h5>
          <a routerLink="/" class="btn btn-primary">Home</a>
        </div>
      } @else {
        <div class="text-center mb-5">
          <div class="text-success mb-3" style="font-size:72px;"><i class="bi bi-bag-check-fill"></i></div>
          <h2 class="fw-bold mb-2">Order Placed Successfully!</h2>
          <p class="text-muted">Thank you for your order. We'll notify you when it ships.</p>
          <div class="badge bg-primary fs-6 px-4 py-2">{{ order()!.order_number }}</div>
        </div>

        <div class="row justify-content-center g-4">
          <div class="col-md-7">
            <div class="card border-0 shadow-sm mb-3">
              <div class="card-body">
                <h6 class="fw-bold mb-3">Order Details</h6>
                <div class="row g-2 small">
                  <div class="col-6">
                    <div class="text-muted">Order Date</div>
                    <div class="fw-semibold">{{ order()!.created_at | date:'dd MMM yyyy, h:mm a' }}</div>
                  </div>
                  <div class="col-6">
                    <div class="text-muted">Payment</div>
                    <div class="fw-semibold text-capitalize">{{ order()!.payment_mode.replace('_', ' ') }}</div>
                  </div>
                  <div class="col-6">
                    <div class="text-muted">Delivery Type</div>
                    <div class="fw-semibold text-capitalize">{{ order()!.delivery_type }}</div>
                  </div>
                  <div class="col-6">
                    <div class="text-muted">Status</div>
                    <span class="badge text-capitalize" [class]="'badge-' + order()!.status">{{ order()!.status }}</span>
                  </div>
                </div>
              </div>
            </div>

            @if (order()!.items?.length) {
              <div class="card border-0 shadow-sm mb-3">
                <div class="card-body">
                  <h6 class="fw-bold mb-3">Items</h6>
                  @for (item of order()!.items; track item.id) {
                    <div class="d-flex justify-content-between small mb-2">
                      <span>{{ item.product_name }} × {{ item.quantity }}</span>
                      <span class="fw-semibold">&#8377;{{ item.total_price | number:'1.0-0' }}</span>
                    </div>
                  }
                  <hr>
                  <div class="d-flex justify-content-between small"><span>Subtotal</span><span>&#8377;{{ order()!.subtotal | number:'1.0-0' }}</span></div>
                  <div class="d-flex justify-content-between small"><span>Delivery</span><span>{{ order()!.delivery_fee === 0 ? 'FREE' : '₹' + order()!.delivery_fee }}</span></div>
                  <hr>
                  <div class="d-flex justify-content-between fw-bold"><span>Total</span><span>&#8377;{{ order()!.total | number:'1.0-0' }}</span></div>
                </div>
              </div>
            }

            @if (order()!.address) {
              <div class="card border-0 shadow-sm mb-3">
                <div class="card-body">
                  <h6 class="fw-bold mb-2">Delivery Address</h6>
                  <div class="small">
                    <div class="fw-semibold">{{ order()!.address!.name }}</div>
                    <div class="text-muted">{{ order()!.address!.phone }}</div>
                    <div class="text-muted">{{ order()!.address!.line1 }}, {{ order()!.address!.city }}, {{ order()!.address!.state }} - {{ order()!.address!.pincode }}</div>
                  </div>
                </div>
              </div>
            }

            <div class="d-flex gap-3 justify-content-center mt-4">
              <a [routerLink]="['/account/orders', order()!.id]" class="btn btn-primary">Track Order</a>
              <a routerLink="/products" class="btn btn-outline-primary">Continue Shopping</a>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class OrderConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderSvc = inject(OrderService);

  order = signal<Order | null>(null);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    const order = await this.orderSvc.getOrderById(id);
    this.order.set(order);
    this.loading.set(false);
  }
}
