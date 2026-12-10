import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginUserDto, RegisterUserDto, User } from '../models/user';

//the api answers login with only the token
interface AuthResponse {
  token: string;
}

//what the api puts inside the token
interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  exp: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthCustomService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private authUrl = `${environment.apiUri}/auth`;

  //the token stays in memory only, not in localstorage
  private _token = signal<string | null>(null);
  private _currentUser = signal<User | null>(null);
  private expiryTimer?: ReturnType<typeof setTimeout>;

  currentUser = this._currentUser.asReadonly();
  isAuthenticated = computed(() => this._currentUser() !== null);

  get token(): string | null {
    return this._token();
  }

  addUser(user: RegisterUserDto): Observable<User> {
    return this.http.post<User>(`${this.authUrl}/register`, user);
  }

  login(credentials: LoginUserDto): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.authUrl}/login`, credentials)
      .pipe(tap((res) => this.setSession(res.token)));
  }

  logout(): void {
    clearTimeout(this.expiryTimer);
    this._token.set(null);
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private setSession(token: string): void {
    const payload = this.decodeToken(token);
    this._token.set(token);
    this._currentUser.set({ id: payload.sub, name: payload.name, email: payload.email });
    this.startExpiryTimer(payload.exp);
  }

  private decodeToken(token: string): TokenPayload {
    //the payload is the middle part of the token and it is base64url
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  }

  private startExpiryTimer(exp: number): void {
    clearTimeout(this.expiryTimer);
    //exp is in seconds and the timer wants milliseconds
    const msLeft = exp * 1000 - Date.now();
    this.expiryTimer = setTimeout(() => this.logout(), msLeft);
  }
}
