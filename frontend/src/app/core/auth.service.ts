import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

interface TokenResponse { access_token: string; token_type: string; expires_in: number; role: 'admin' | 'student'; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'admin_access_token';
  private readonly roleKey = 'authenticated_role';
  private readonly sessionToken = signal(sessionStorage.getItem(this.tokenKey));
  private readonly sessionRole = signal(sessionStorage.getItem(this.roleKey));

  registerStudent(username: string, password: string, passwordConfirmation: string): Observable<{ username: string; role: string }> {
    return this.http.post<{ username: string; role: string }>(`${environment.apiUrl}/auth/register`, {
      username, password, password_confirmation: passwordConfirmation,
    });
  }

  login(username: string, password: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${environment.apiUrl}/auth/login`, { username, password }).pipe(
      tap((response) => {
        sessionStorage.setItem(this.tokenKey, response.access_token);
        sessionStorage.setItem(this.roleKey, response.role);
        this.sessionToken.set(response.access_token);
        this.sessionRole.set(response.role);
      }),
    );
  }

  token(): string | null { return this.sessionToken(); }
  isAuthenticated(): boolean { return this.token() !== null; }
  isStudent(): boolean { return this.sessionRole() === 'student'; }
  isAdmin(): boolean { return this.sessionRole() === 'admin'; }
  logout(): void {
    sessionStorage.removeItem(this.tokenKey); sessionStorage.removeItem(this.roleKey);
    this.sessionToken.set(null); this.sessionRole.set(null);
  }
}
