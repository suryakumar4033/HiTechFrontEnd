import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex align-items-center" style="background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%);">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-md-5 col-lg-4">
            <div class="text-center mb-4">
              <a routerLink="/" class="text-decoration-none">
                <div class="d-inline-flex align-items-center gap-2 mb-2">
                  <i class="bi bi-phone-fill text-primary fs-2"></i>
                  <span class="fs-2 fw-bold text-primary">MobiZone</span>
                </div>
              </a>
              <p class="text-muted">Create your account to get started.</p>
            </div>

            <div class="card shadow-sm border-0">
              <div class="card-body p-4">
                <h5 class="fw-bold mb-4">Create Account</h5>

                @if (errorMsg()) {
                  <div class="alert alert-danger py-2 small">
                    <i class="bi bi-exclamation-circle me-2"></i>{{ errorMsg() }}
                  </div>
                }

                @if (successMsg()) {
                  <div class="alert alert-success py-2 small">
                    <i class="bi bi-check-circle me-2"></i>{{ successMsg() }}
                  </div>
                }

                <form [formGroup]="form" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Full Name</label>
                    <input type="text" class="form-control" formControlName="fullName"
                      placeholder="John Doe"
                      [class.is-invalid]="form.get('fullName')?.touched && form.get('fullName')?.invalid">
                    @if (form.get('fullName')?.touched && form.get('fullName')?.hasError('required')) {
                      <div class="invalid-feedback">Full name is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Email Address</label>
                    <input type="email" class="form-control" formControlName="email"
                      placeholder="you@example.com"
                      [class.is-invalid]="form.get('email')?.touched && form.get('email')?.invalid">
                    @if (form.get('email')?.touched && form.get('email')?.hasError('required')) {
                      <div class="invalid-feedback">Email is required</div>
                    }
                    @if (form.get('email')?.touched && form.get('email')?.hasError('email')) {
                      <div class="invalid-feedback">Enter a valid email</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Password</label>
                    <div class="input-group">
                      <input [type]="showPassword() ? 'text' : 'password'" class="form-control" formControlName="password"
                        placeholder="Min 6 characters"
                        [class.is-invalid]="form.get('password')?.touched && form.get('password')?.invalid">
                      <button type="button" class="btn btn-outline-secondary btn-sm" (click)="showPassword.set(!showPassword())">
                        <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                      </button>
                    </div>
                    @if (form.get('password')?.touched && form.get('password')?.hasError('minlength')) {
                      <div class="text-danger small mt-1">Password must be at least 6 characters</div>
                    }
                  </div>

                  <button type="submit" class="btn btn-primary w-100" [disabled]="loading()">
                    @if (loading()) {
                      <span class="spinner-border spinner-border-sm me-2"></span>
                    }
                    Create Account
                  </button>
                </form>

                <hr>
                <p class="text-center small mb-0">
                  Already have an account?
                  <a routerLink="/auth/login" class="fw-semibold">Sign In</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');
  showPassword = signal(false);

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errorMsg.set('');

    const { email, password, fullName } = this.form.value;
    const { error } = await this.auth.signUp(email!, password!, fullName!);

    this.loading.set(false);
    if (error) {
      this.errorMsg.set(error);
      return;
    }
    this.router.navigate(['/']);
  }
}
