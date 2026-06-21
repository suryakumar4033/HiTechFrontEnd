import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { ServiceRequestService } from '../../../core/services/service-request.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div>
      <h4 class="fw-bold mb-4">Dashboard</h4>

      <!-- Stats Cards -->
      <div class="row g-3 mb-4">
        @for (stat of stats(); track stat.label) {
          <div class="col-sm-6 col-lg-3">
            <div class="card border-0 shadow-sm">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="rounded-3 d-flex align-items-center justify-content-center"
                  style="width:50px;height:50px;" [style.background]="stat.bg">
                  <i class="bi fs-4 text-white" [class]="'bi-' + stat.icon"></i>
                </div>
                <div>
                  <div class="fs-4 fw-bold">{{ stat.value }}</div>
                  <div class="text-muted small">{{ stat.label }}</div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Quick Actions -->
      <div class="row g-3 mb-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm">
            <div class="card-body">
              <h6 class="fw-bold mb-3">Quick Actions</h6>
              <div class="d-flex flex-wrap gap-2">
                <a routerLink="/admin/products" [queryParams]="{action: 'new'}" class="btn btn-primary btn-sm">
                  <i class="bi bi-plus me-1"></i>Add Product
                </a>
                <a routerLink="/admin/categories" class="btn btn-outline-primary btn-sm">
                  <i class="bi bi-grid me-1"></i>Manage Categories
                </a>
                <a routerLink="/admin/orders" class="btn btn-outline-primary btn-sm">
                  <i class="bi bi-bag me-1"></i>View Orders
                </a>
                <a routerLink="/admin/services" class="btn btn-outline-success btn-sm">
                  <i class="bi bi-tools me-1"></i>Service Requests
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="row g-3">
        <div class="col-md-6">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-transparent fw-bold">Recent Orders</div>
            <div class="card-body p-0">
              @for (order of recentOrders(); track order.id) {
                <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                  <div>
                    <div class="small fw-semibold">{{ order.order_number }}</div>
                    <div class="text-muted" style="font-size:11px;">&#8377;{{ order.total }}</div>
                  </div>
                  <span class="badge text-capitalize" [class]="'badge-' + order.status" style="font-size:10px;">{{ order.status }}</span>
                </div>
              }
              @if (recentOrders().length === 0) {
                <p class="text-muted small p-3 mb-0">No orders yet</p>
              }
            </div>
          </div>
        </div>

        <div class="col-md-6">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-transparent fw-bold">Recent Service Requests</div>
            <div class="card-body p-0">
              @for (req of recentServices(); track req.id) {
                <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                  <div>
                    <div class="small fw-semibold">{{ req.brand }} {{ req.model }}</div>
                    <div class="text-muted" style="font-size:11px;">{{ req.service_type?.name }}</div>
                  </div>
                  <span class="badge text-capitalize" [class]="'badge-' + req.status" style="font-size:10px;">{{ req.status.replace('_', ' ') }}</span>
                </div>
              }
              @if (recentServices().length === 0) {
                <p class="text-muted small p-3 mb-0">No service requests yet</p>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private orderSvc = inject(OrderService);
  private productSvc = inject(ProductService);
  private svcSvc = inject(ServiceRequestService);

  stats = signal<Array<{label: string; value: number; icon: string; bg: string}>>([]);
  recentOrders = signal<any[]>([]);
  recentServices = signal<any[]>([]);

  async ngOnInit(): Promise<void> {
    const [orders, services, products, categories] = await Promise.all([
      this.orderSvc.getAllOrders(),
      this.svcSvc.getAllRequests(),
      this.productSvc.getProducts({ page_size: 1 }),
      this.productSvc.getCategories()
    ]);

    this.stats.set([
      { label: 'Total Orders', value: orders.length, icon: 'bag', bg: '#0066cc' },
      { label: 'Service Requests', value: services.length, icon: 'tools', bg: '#198754' },
      { label: 'Products', value: products.count, icon: 'phone', bg: '#fd7e14' },
      { label: 'Categories', value: categories.length, icon: 'grid', bg: '#6f42c1' }
    ]);

    this.recentOrders.set(orders.slice(0, 5));
    this.recentServices.set(services.slice(0, 5));
  }
}
