import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Profile } from '../models';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id: string;
  email: string;
}

interface LoginResponse {
  token: string;
  user: AuthUser;
  profile: Profile;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'mobizone_token';
  private readonly USER_KEY = 'mobizone_user';
  private readonly PROFILE_KEY = 'mobizone_profile';

  currentUser = signal<AuthUser | null>(this.loadUser());
  currentProfile = signal<Profile | null>(this.loadProfile());
  loading = signal(false);

  get isLoggedIn(): boolean {
    return this.currentUser() !== null && !!this.getToken();
  }

  get isAdmin(): boolean {
    return this.currentProfile()?.role === 'admin';
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private loadProfile(): Profile | null {
    try {
      const raw = localStorage.getItem(this.PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveSession(token: string, user: AuthUser, profile: Profile): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    this.currentUser.set(user);
    this.currentProfile.set(profile);
  }

  private clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.PROFILE_KEY);
    this.currentUser.set(null);
    this.currentProfile.set(null);
  }

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    try {
      const res = await firstValueFrom(
        this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password })
      );
      this.saveSession(res.token, res.user, res.profile);
      return { error: null };
    } catch (err: unknown) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Invalid email or password';
      return { error: msg };
    }
  }

  async signUp(email: string, password: string, fullName: string): Promise<{ error: string | null }> {
    try {
      const res = await firstValueFrom(
        this.http.post<LoginResponse>(`${environment.apiUrl}/auth/register`, { email, password, fullName })
      );
      this.saveSession(res.token, res.user, res.profile);
      return { error: null };
    } catch (err: unknown) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Registration failed';
      return { error: msg };
    }
  }

  async signOut(): Promise<void> {
    this.clearSession();
    this.router.navigate(['/']);
  }

  async refreshProfile(): Promise<void> {
    if (!this.isLoggedIn) return;
    try {
      const profile = await firstValueFrom(
        this.http.get<Profile>(`${environment.apiUrl}/profile`)
      );
      this.currentProfile.set(profile);
      localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Keep existing cached profile
    }
  }
}
