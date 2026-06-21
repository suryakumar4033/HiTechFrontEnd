import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, NgClass, TitleCasePipe } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, NgClass, TitleCasePipe],
  template: `
    <div>
      <h5 class="fw-bold mb-4">My Orders</h5>

      @if (loading()) {
        <div class="text-center py-4"><div class="spinner-border text-primary"></div></div>
      } @else if (orders().length === 0) {
        <div class="text-center py-5">
          <i class="bi bi-bag fs-1 text-muted"></i>
          <h5 class="mt-3 text-muted">No orders yet</h5>
          <a routerLink="/products" class="btn btn-primary mt-2">Start Shopping</a>
        </div>
      } @else {
        @for (order of orders(); track order.id) {
          <div class="card border-0 shadow-sm mb-3 card-hoverable">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <div class="fw-bold">{{ order.order_number }}</div>
                  <div class="text-muted small">{{ order.created_at | date:'dd MMM yyyy, h:mm a' }}</div>
                </div>
                <div class="text-end">
                  <div class="fw-bold">&#8377;{{ order.total | number:'1.0-0' }}</div>
                  <span class="badge text-capitalize" [ngClass]="statusClass(order.status)">{{ order.status }}</span>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 align-items-center">
                <div class="text-muted small flex-grow-1">
                  <i class="bi bi-credit-card me-1"></i>{{ order.payment_mode.replace('_', ' ').toUpperCase() }}
                  <span class="ms-3"><i class="bi bi-truck me-1"></i>{{ order.delivery_type | titlecase }}</span>
                </div>
                <a [routerLink]="['/account/orders', order.id]" class="btn btn-outline-primary btn-sm">
                  View Details
                </a>
              </div>
            </div>
          </div>
        }
      }
    </div>
  `
})
export class OrdersComponent implements OnInit {
  private orderSvc = inject(OrderService);

  orders = signal<Order[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    this.orders.set(await this.orderSvc.getOrders());
    this.loading.set(false);
  }

  statusClass(status: string): Record<string, boolean> {
    const map: Record<string, string> = {
      placed: 'bg-secondary',
      confirmed: 'bg-primary',
      processing: 'bg-warning text-dark',
      shipped: 'bg-info text-dark',
      delivered: 'bg-success',
      cancelled: 'bg-danger',
      returned: 'bg-dark'
    };
    return { [map[status] ?? 'bg-secondary']: true };
  }
}
