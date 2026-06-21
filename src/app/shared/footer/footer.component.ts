import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-dark text-light mt-5">
      <div class="container py-5">
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <i class="bi bi-phone-fill fs-4 text-primary"></i>
              <span class="fs-4 fw-bold">MobiZone</span>
            </div>
            <p class="text-secondary small">
              Your trusted destination for mobiles, accessories, and doorstep repair service.
              We offer wholesale prices — no hidden discounts needed.
            </p>
            <div class="d-flex gap-3 mt-3">
              <a href="#" class="text-secondary fs-5"><i class="bi bi-facebook"></i></a>
              <a href="#" class="text-secondary fs-5"><i class="bi bi-instagram"></i></a>
              <a href="#" class="text-secondary fs-5"><i class="bi bi-twitter-x"></i></a>
              <a href="#" class="text-secondary fs-5"><i class="bi bi-youtube"></i></a>
            </div>
          </div>

          <div class="col-sm-4 col-lg-2">
            <h6 class="fw-semibold mb-3">Shop</h6>
            <ul class="list-unstyled small">
              <li class="mb-2"><a routerLink="/products" class="text-secondary text-decoration-none">All Products</a></li>
              <li class="mb-2"><a routerLink="/products" [queryParams]="{category:'mobiles'}" class="text-secondary text-decoration-none">Mobiles</a></li>
              <li class="mb-2"><a routerLink="/products" [queryParams]="{category:'accessories'}" class="text-secondary text-decoration-none">Accessories</a></li>
              <li class="mb-2"><a routerLink="/products" [queryParams]="{deals:'true'}" class="text-secondary text-decoration-none">Deals of the Day</a></li>
            </ul>
          </div>

          <div class="col-sm-4 col-lg-2">
            <h6 class="fw-semibold mb-3">Services</h6>
            <ul class="list-unstyled small">
              <li class="mb-2"><a routerLink="/service" class="text-secondary text-decoration-none">Book Repair</a></li>
              <li class="mb-2"><a routerLink="/service" class="text-secondary text-decoration-none">Track Service</a></li>
              <li class="mb-2"><a routerLink="/account/services" class="text-secondary text-decoration-none">My Requests</a></li>
            </ul>
          </div>

          <div class="col-sm-4 col-lg-2">
            <h6 class="fw-semibold mb-3">Account</h6>
            <ul class="list-unstyled small">
              <li class="mb-2"><a routerLink="/account/profile" class="text-secondary text-decoration-none">My Profile</a></li>
              <li class="mb-2"><a routerLink="/account/orders" class="text-secondary text-decoration-none">My Orders</a></li>
              <li class="mb-2"><a routerLink="/auth/login" class="text-secondary text-decoration-none">Login</a></li>
              <li class="mb-2"><a routerLink="/auth/register" class="text-secondary text-decoration-none">Register</a></li>
            </ul>
          </div>

          <div class="col-lg-2">
            <h6 class="fw-semibold mb-3">Support</h6>
            <ul class="list-unstyled small">
              <li class="mb-2"><span class="text-secondary">Call: +91 98765 43210</span></li>
              <li class="mb-2"><span class="text-secondary">Mon-Sat: 9AM–8PM</span></li>
              <li class="mb-2"><a href="mailto:support@mobizone.in" class="text-secondary text-decoration-none">support&#64;mobizone.in</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="border-top border-secondary">
        <div class="container py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <p class="text-secondary small mb-0">&copy; 2026 MobiZone. All rights reserved.</p>
          <div class="d-flex gap-3 small">
            <a href="#" class="text-secondary text-decoration-none">Privacy Policy</a>
            <a href="#" class="text-secondary text-decoration-none">Terms of Service</a>
            <a href="#" class="text-secondary text-decoration-none">FAQ</a>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
