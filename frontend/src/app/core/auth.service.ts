import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, FarmerProfile } from './models';

const TOKEN_KEY = 'olivesmart_token';
const FARMER_KEY = 'olivesmart_farmer';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = environment.apiUrl;

  private readonly _farmer = signal<FarmerProfile | null>(this.loadFarmer());
  readonly farmer = this._farmer.asReadonly();
  readonly isLoggedIn = computed(() => this._farmer() !== null && !!this.getToken());
  readonly isAdmin = computed(() => this._farmer()?.role === 'ADMIN');

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.base}/auth/login`, { email, password })
      .pipe(tap((res) => this.saveSession(res)));
  }

  register(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    region?: string;
  }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.base}/auth/register`, payload)
      .pipe(tap((res) => this.saveSession(res)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(FARMER_KEY);
    this._farmer.set(null);
    this.router.navigate(['/login']);
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(FARMER_KEY, JSON.stringify(res.farmer));
    this._farmer.set(res.farmer);
  }

  private loadFarmer(): FarmerProfile | null {
    try {
      const raw = localStorage.getItem(FARMER_KEY);
      return raw ? (JSON.parse(raw) as FarmerProfile) : null;
    } catch {
      return null;
    }
  }
}
