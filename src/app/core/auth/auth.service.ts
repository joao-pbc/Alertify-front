import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { LoginRequest, RegisterRequest, AuthResponse, JwtPayload } from '../models/auth.model';
import { ApiResponse } from '../models/api-response.model';

const TOKEN_KEY = 'alertify_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  /** Reactive signal for the current user's name */
  readonly userName = signal<string>('');

  constructor() {
    this.loadUserFromToken();
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, payload).pipe(
      map(res => res.data),
      tap(data => this.storeToken(data.token))
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register`, payload).pipe(
      map(res => res.data),
      tap(data => this.storeToken(data.token))
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.userName.set('');
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  private storeToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.loadUserFromToken();
  }

  private loadUserFromToken(): void {
    const token = this.getToken();
    if (!token) return;
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      // Prefer name from token, fallback to sub (email)
      this.userName.set(decoded.name ?? decoded.sub);
    } catch {
      // Invalid token — silently ignore
    }
  }
}
