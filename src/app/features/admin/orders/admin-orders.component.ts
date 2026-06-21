import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe],
  template: `
    <div>
      <h4 class="fw-bold mb-4">Orders</h4>

      <!-- Filters -->
      <div class="card border-0 shadow-sm mb-3">
        <div class="card-body py-2">
          <div class="d-flex gap-2 flex-wrap align-items-center">
            <select class="form-select form-select-sm" style="width:auto;" [(ngModel)]="statusFilter" (change)="filterOrders()">
              <option value="">All Statuses</option>
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <span class="text-muted small">{{ filtered().length }} orders</span>
          </div>
        </div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
          @if (loading()) {
            <div class="text-center p-4"><div class="spinner-border text-primary"></div></div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th class="small">Order</th>
                    <th class="small">Date</th>
                    <th class="small">Total</th>
                    <th class="small">Payment</th>
                    <th class="small">Status</th>
                    <th class="small">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (order of filtered(); track order.id) {
                    <tr>
                      <td class="small fw-semibold">{{ order.order_number }}</td>
                      <td class="small text-muted">{{ order.created_at | date:'dd MMM yy' }}</td>
                      <td class="small fw-bold">&#8377;{{ order.total | number:'1.0-0' }}</td>
                      <td class="small text-capitalize text-muted">{{ order.payment_mode.replace('_', ' ') }}</td>
                      <td>
                        <select class="form-select form-select-sm"
                          [value]="order.status"
                          (change)="onStatusChange(order.id, $event)"
                          style="width:auto;font-size:11px;">
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="returned">Returned</option>
                        </select>
                      </td>
                      <td>
                        @if (order.address) {
                          <div class="small text-muted" style="font-size:11px;">
                            {{ order.address.city }}
                          </div>
                        }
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
export class AdminOrdersComponent implements OnInit {
  private orderSvc = inject(OrderService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);
  filtered = signal<Order[]>([]);
  loading = signal(true);
  statusFilter = '';

  async ngOnInit(): Promise<void> {
    const orders = await this.orderSvc.getAllOrders();
    this.orders.set(orders);
    this.filtered.set(orders);
    this.loading.set(false);
  }

  filterOrders(): void {
    if (!this.statusFilter) {
      this.filtered.set(this.orders());
    } else {
      this.filtered.set(this.orders().filter(o => o.status === this.statusFilter));
    }
  }

  onStatusChange(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.updateStatus(id, status);
  }

  async updateStatus(id: string, status: string): Promise<void> {
    const { error } = await this.orderSvc.updateOrderStatus(id, status as Order['status']);
    if (error) { this.toast.error(error); return; }
    this.orders.update(list => list.map(o => o.id === id ? { ...o, status: status as Order['status'] } : o));
    this.filterOrders();
    this.toast.success('Order status updated');
  }
}
