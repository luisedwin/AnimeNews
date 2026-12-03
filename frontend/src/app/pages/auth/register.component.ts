import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  nombre = '';
  apellido = '';
  correo = '';
  contrasena = '';
  readonly loading = signal(false);
  readonly error = signal('');

  registrarse(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.register({
      nombre: this.nombre.trim(),
      apellido: this.apellido.trim(),
      correo: this.correo.trim(),
      contrasena: this.contrasena,
    }).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (requestError: { status?: number }) => {
        this.error.set(requestError.status === 409
          ? 'Ya existe una cuenta con ese correo.'
          : requestError.status === 0
            ? 'No se pudo conectar con el servidor. Inténtalo más tarde.'
            : 'No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.');
        this.loading.set(false);
      },
    });
  }
}
