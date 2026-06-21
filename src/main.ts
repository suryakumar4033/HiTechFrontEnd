import { Component, inject, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app/app.routes';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { mockInterceptor } from './app/core/interceptors/mock.interceptor';
import { NavbarComponent } from './app/shared/navbar/navbar.component';
import { FooterComponent } from './app/shared/footer/footer.component';
import { ToastComponent } from './app/shared/toast/toast.component';
import { CartService } from './app/core/services/cart.service';
import { AuthService } from './app/core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent],
  template: `
    <app-navbar />
    <router-outlet />
    <app-footer />
    <app-toast />
  `
})
export class AppComponent implements OnInit {
  private auth = inject(AuthService);
  private cart = inject(CartService);

  async ngOnInit(): Promise<void> {
    if (this.auth.isLoggedIn) {
      await this.cart.loadCart();
    }
  }
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([mockInterceptor, authInterceptor]))
  ]
});
