import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthResponse, User } from './models';

const API_URL = 'http://localhost:3000';
const TOKEN_KEY = 'assembly-line-manager-token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {
    if (this.token) {
      this.me().subscribe({ error: () => this.logout() });
    }
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get isLoggedIn(): boolean {
    return Boolean(this.token);
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }).pipe(tap((response) => this.persist(response)));
  }

  register(email: string, password: string) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, { email, password }).pipe(tap((response) => this.persist(response)));
  }

  me() {
    return this.http.get<User>(`${API_URL}/auth/me`).pipe(tap((user) => this.user.set(user)));
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
    void this.router.navigateByUrl('/login');
  }

  private persist(response: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    this.user.set(response.user);
  }
}
