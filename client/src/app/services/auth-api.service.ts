import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../interfaces/auth-response';
import { LoginResponse } from '../interfaces/login-response';

@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  private apiUrl = `${environment.apiUrl}/autenticacion`;
  constructor(private http: HttpClient) {}

  login(data: { identifier: string; password: string }) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data);
  }

  registro(formData: FormData) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/registro`, formData);
  }

  autorizar(token: string) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/autorizar`, { token });
  }

  refrescar(token: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/refrescar`, { token });
  }
}
