import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { Usuario, LoginCredentials, RegistroDatos } from './models';

const API_BASE_URL = window.__APP_CONFIG__?.apiBaseUrl || environment.apiBaseUrl;
const USER_STORAGE_KEY = 'anime-news-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<Usuario | null>(this.readSavedUser());

  register(datos: RegistroDatos): Observable<Usuario> {
    return this.http.post<Usuario>(`${API_BASE_URL}/auth/register`, datos).pipe(
      tap((usuario) => this.saveUser(usuario)),
    );
  }

  login(datos: LoginCredentials): Observable<Usuario> {
    return this.http.post<Usuario>(`${API_BASE_URL}/auth/login`, datos).pipe(
      tap((usuario) => this.saveUser(usuario)),
    );
  }

  logout(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.user.set(null);
  }

  private saveUser(usuario: Usuario): void {
    const profile: Usuario = {
      id: usuario.id,
      correo: usuario.correo,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    this.user.set(profile);
  }

  private readSavedUser(): Usuario | null {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (!saved) return null;

    try {
      const value: unknown = JSON.parse(saved);
      if (
        typeof value === 'object'
        && value !== null
        && 'id' in value
        && typeof value.id === 'number'
        && 'correo' in value
        && typeof value.correo === 'string'
        && 'nombre' in value
        && typeof value.nombre === 'string'
        && 'apellido' in value
        && typeof value.apellido === 'string'
      ) {
        return {
          id: value.id,
          correo: value.correo,
          nombre: value.nombre,
          apellido: value.apellido,
        };
      }
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }

    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}
