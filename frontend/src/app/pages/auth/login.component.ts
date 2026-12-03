import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  correo = '';
  contrasena = '';
  readonly loading = signal(false);
  readonly error = signal('');

  iniciarSesion(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login({ correo: this.correo.trim(), contrasena: this.contrasena }).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (requestError: { status?: number }) => {
        this.error.set(requestError.status === 401
          ? 'El correo o la contraseña no son correctos.'
          : requestError.status === 0
            ? 'No se pudo conectar con el servidor. Inténtalo más tarde.'
            : 'No se pudo iniciar sesión. Revisa los datos e inténtalo de nuevo.');
        this.loading.set(false);
      },
    });
  }
}
