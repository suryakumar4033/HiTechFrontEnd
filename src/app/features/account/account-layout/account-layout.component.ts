import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-account-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="container my-4">
      <div class="row g-4">
        <!-- Sidebar -->
        <div class="col-md-3">
          <div class="card border-0 shadow-sm">
            <div class="card-body text-center p-4">
              <div class="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center mb-3"
                style="width:64px;height:64px;">
                <i class="bi bi-person-fill text-white fs-3"></i>
              </div>
              <div class="fw-bold">{{ auth.currentProfile()?.full_name ?? 'User' }}</div>
              <div class="text-muted small">{{ auth.currentProfile()?.email }}</div>
            </div>
            <nav class="nav flex-column pb-3">
              <a routerLink="/account/profile" routerLinkActive="bg-primary-subtle text-primary fw-semibold"
                class="nav-link text-dark px-4 py-2">
                <i class="bi bi-person me-2"></i>My Profile
              </a>
              <a routerLink="/account/orders" routerLinkActive="bg-primary-subtle text-primary fw-semibold"
                class="nav-link text-dark px-4 py-2">
                <i class="bi bi-bag me-2"></i>My Orders
              </a>
              <a routerLink="/account/services" routerLinkActive="bg-primary-subtle text-primary fw-semibold"
                class="nav-link text-dark px-4 py-2">
                <i class="bi bi-tools me-2"></i>Service Requests
              </a>
              <hr class="mx-3">
              <button class="nav-link text-danger px-4 py-2 border-0 bg-transparent text-start" (click)="auth.signOut()">
                <i class="bi bi-box-arrow-right me-2"></i>Logout
              </button>
            </nav>
          </div>
        </div>

        <!-- Content -->
        <div class="col-md-9">
          <router-outlet />
        </div>
      </div>
    </div>
  `
})
export class AccountLayoutComponent {
  auth = inject(AuthService);
}
