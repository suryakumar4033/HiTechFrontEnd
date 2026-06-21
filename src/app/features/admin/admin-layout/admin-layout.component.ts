import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="d-flex" style="min-height: calc(100vh - 56px);">
      <!-- Sidebar -->
      <aside class="admin-sidebar" style="width: 220px; flex-shrink: 0;">
        <div class="px-3 py-3 border-bottom border-secondary">
          <div class="small text-secondary fw-semibold">ADMIN PANEL</div>
          <div class="text-white small mt-1">{{ auth.currentProfile()?.full_name }}</div>
        </div>
        <nav class="nav flex-column py-2">
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-link">
            <i class="bi bi-speedometer2 me-2"></i>Dashboard
          </a>
          <div class="px-3 py-1 mt-2 small text-secondary fw-semibold" style="font-size:10px;letter-spacing:1px;">CATALOG</div>
          <a routerLink="/admin/products" routerLinkActive="active" class="nav-link">
            <i class="bi bi-phone me-2"></i>Products
          </a>
          <a routerLink="/admin/categories" routerLinkActive="active" class="nav-link">
            <i class="bi bi-grid me-2"></i>Categories
          </a>
          <a routerLink="/admin/brands" routerLinkActive="active" class="nav-link">
            <i class="bi bi-award me-2"></i>Brands
          </a>
          <div class="px-3 py-1 mt-2 small text-secondary fw-semibold" style="font-size:10px;letter-spacing:1px;">OPERATIONS</div>
          <a routerLink="/admin/orders" routerLinkActive="active" class="nav-link">
            <i class="bi bi-bag me-2"></i>Orders
          </a>
          <a routerLink="/admin/services" routerLinkActive="active" class="nav-link">
            <i class="bi bi-tools me-2"></i>Service Requests
          </a>
          <a routerLink="/admin/service-types" routerLinkActive="active" class="nav-link">
            <i class="bi bi-list-check me-2"></i>Service Types
          </a>
          <hr class="border-secondary mx-2">
          <a routerLink="/" class="nav-link">
            <i class="bi bi-house me-2"></i>Back to Site
          </a>
          <button class="nav-link text-danger border-0 bg-transparent text-start" (click)="auth.signOut()">
            <i class="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </nav>
      </aside>

      <!-- Content -->
      <main class="flex-grow-1 p-4 bg-light">
        <router-outlet />
      </main>
    </div>
  `
})
export class AdminLayoutComponent {
  auth = inject(AuthService);
}
