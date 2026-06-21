import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary sticky-top">
      <div class="container">
        <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/">
          <i class="bi bi-phone-fill"></i>
          <span>MobiZone</span>
        </a>

        <div class="d-flex align-items-center gap-2 order-lg-2">
          <!-- Cart -->
          <a routerLink="/cart" class="btn btn-outline-light btn-sm position-relative">
            <i class="bi bi-cart3"></i>
            @if (cart.itemCount() > 0) {
              <span class="cart-badge">{{ cart.itemCount() }}</span>
            }
          </a>

          <!-- Auth -->
          @if (auth.isLoggedIn) {
            <div class="dropdown">
              <button class="btn btn-outline-light btn-sm dropdown-toggle" type="button" data-bs-toggle="dropdown">
                <i class="bi bi-person-fill me-1"></i>
                {{ getFirstName() }}
              </button>
              <ul class="dropdown-menu dropdown-menu-end">
                @if (auth.isAdmin) {
                  <li><a class="dropdown-item" routerLink="/admin"><i class="bi bi-speedometer2 me-2"></i>Admin Panel</a></li>
                  <li><hr class="dropdown-divider"></li>
                }
                <li><a class="dropdown-item" routerLink="/account/profile"><i class="bi bi-person me-2"></i>My Profile</a></li>
                <li><a class="dropdown-item" routerLink="/account/orders"><i class="bi bi-bag me-2"></i>My Orders</a></li>
                <li><a class="dropdown-item" routerLink="/account/services"><i class="bi bi-tools me-2"></i>My Services</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><button class="dropdown-item text-danger" (click)="auth.signOut()"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
              </ul>
            </div>
          } @else {
            <a routerLink="/auth/login" class="btn btn-light btn-sm">Login</a>
          }
        </div>

        <button class="navbar-toggler order-lg-1" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse order-lg-1" id="navbarNav">
          <!-- Search -->
          <div class="input-group my-2 my-lg-0 mx-lg-3" style="max-width: 360px;">
            <input type="text" class="form-control form-control-sm" placeholder="Search mobiles, accessories..."
              [(ngModel)]="searchQuery" (keyup.enter)="search()">
            <button class="btn btn-warning btn-sm" (click)="search()">
              <i class="bi bi-search"></i>
            </button>
          </div>

          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" routerLink="/products" [queryParams]="{category: 'mobiles'}" routerLinkActive="active">
                Mobiles
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/products" [queryParams]="{category: 'accessories'}" routerLinkActive="active">
                Accessories
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/service" routerLinkActive="active">
                <i class="bi bi-tools me-1"></i>Repair Service
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  private router = inject(Router);

  searchQuery = '';

  getFirstName(): string {
    const name = this.auth.currentProfile()?.full_name;
    if (!name) return 'Account';
    return name.split(' ')[0] ?? 'Account';
  }

  search(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { search: this.searchQuery.trim() } });
    }
  }
}
