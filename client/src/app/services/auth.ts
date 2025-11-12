import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../interfaces/auth-response';
import { LoginResponse } from '../interfaces/login-response';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(private http: HttpClient) {}

  login(data: { identifier: string; password: string }) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/autenticacion/login`, data);
  }

  registro(formData: FormData) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/autenticacion/registro`, formData);
  }

  autorizar(token: string) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/autenticacion/autorizar`, { token });
  }

  refrescar(token: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/autenticacion/refrescar`, { token });
  }
}
