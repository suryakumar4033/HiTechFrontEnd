import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex align-items-center" style="background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%);">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-5 col-lg-4">
            <div class="text-center mb-4">
              <a routerLink="/" class="text-decoration-none">
                <div class="d-inline-flex align-items-center gap-2 mb-2">
                  <i class="bi bi-phone-fill text-primary fs-2"></i>
                  <span class="fs-2 fw-bold text-primary">MobiZone</span>
                </div>
              </a>
              <p class="text-muted">Welcome back! Sign in to continue.</p>
            </div>

            <div class="card shadow-sm border-0">
              <div class="card-body p-4">
                <h5 class="fw-bold mb-4">Sign In</h5>

                @if (errorMsg()) {
                  <div class="alert alert-danger py-2 small">
                    <i class="bi bi-exclamation-circle me-2"></i>{{ errorMsg() }}
                  </div>
                }

                <form [formGroup]="form" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Email Address</label>
                    <input type="email" class="form-control" formControlName="email"
                      placeholder="you@example.com"
                      [class.is-invalid]="form.get('email')?.touched && form.get('email')?.invalid">
                    @if (form.get('email')?.touched && form.get('email')?.hasError('required')) {
                      <div class="invalid-feedback">Email is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <label class="form-label small fw-semibold mb-0">Password</label>
                    </div>
                    <div class="input-group">
                      <input [type]="showPassword() ? 'text' : 'password'" class="form-control" formControlName="password"
                        placeholder="Enter your password"
                        [class.is-invalid]="form.get('password')?.touched && form.get('password')?.invalid">
                      <button type="button" class="btn btn-outline-secondary btn-sm" (click)="showPassword.set(!showPassword())">
                        <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                      </button>
                    </div>
                    @if (form.get('password')?.touched && form.get('password')?.hasError('required')) {
                      <div class="text-danger small mt-1">Password is required</div>
                    }
                  </div>

                  <button type="submit" class="btn btn-primary w-100" [disabled]="loading()">
                    @if (loading()) {
                      <span class="spinner-border spinner-border-sm me-2"></span>
                    }
                    Sign In
                  </button>
                </form>

                <hr>
                <p class="text-center small mb-0">
                  Don't have an account?
                  <a routerLink="/auth/register" class="fw-semibold">Create Account</a>
                </p>
              </div>
            </div>

            <div class="mt-3 p-3 bg-white rounded border small">
              <div class="fw-semibold text-muted mb-2">Test Accounts:</div>
              <div>Admin: <strong>admin@mobizone.in</strong> / admin123</div>
              <div>User: Register a new account</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  loading = signal(false);
  errorMsg = signal('');
  showPassword = signal(false);

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errorMsg.set('');

    const { email, password } = this.form.value;
    const { error } = await this.auth.signIn(email!, password!);

    if (error) {
      this.errorMsg.set(error);
      this.loading.set(false);
      return;
    }

    const returnUrl = this.route.snapshot.queryParams['returnUrl'] ?? '/';
    this.router.navigateByUrl(returnUrl);
  }
}
