import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { Usuario } from './models';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('anime-news-user');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('anime-news-user');
  });

  it('registers a user and persists only the public profile', () => {
    const profile: Usuario = {
      id: 8,
      correo: 'ana@example.com',
      nombre: 'Ana',
      apellido: 'Lopez',
    };

    auth.register({
      correo: profile.correo,
      contrasena: 'password',
      nombre: profile.nombre,
      apellido: profile.apellido,
    }).subscribe();

    const request = http.expectOne('http://localhost:8080/api/auth/register');
    expect(request.request.method).toBe('POST');
    request.flush(profile);

    expect(auth.user()).toEqual(profile);
    expect(localStorage.getItem('anime-news-user')).toBe(JSON.stringify(profile));
    expect(localStorage.getItem('anime-news-user')).not.toContain('password');
  });

  it('clears the saved profile on logout', () => {
    const profile: Usuario = {
      id: 8,
      correo: 'ana@example.com',
      nombre: 'Ana',
      apellido: 'Lopez',
    };
    localStorage.setItem('anime-news-user', JSON.stringify(profile));
    auth.user.set(profile);

    auth.logout();

    expect(auth.user()).toBeNull();
    expect(localStorage.getItem('anime-news-user')).toBeNull();
  });
});
