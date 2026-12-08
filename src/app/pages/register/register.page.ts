import { Component, inject, signal } from '@angular/core';
import type { AbstractControl, ValidationErrors } from '@angular/forms';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';

import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { authErrorMessage } from '../../services/auth-errors';
import { AuthService } from '../../services/auth.service';

// Valida que las dos contraseñas coincidan
function samePassword(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  imports: [
    EnterAnimationDirective,
    ReactiveFormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonIcon,
    IonButton,
    IonSpinner,
  ],
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private nav = inject(NavController);
  private toast = inject(ToastController);

  readonly loading = signal(false);
  readonly showPassword = signal(false);

  form = this.fb.nonNullable.group(
    {
      full_name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    },
    { validators: samePassword },
  );

  // El error se muestra solo después de tocar el campo o intentar enviar
  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  mismatch(): boolean {
    return this.form.hasError('mismatch') && this.form.controls.confirm.touched;
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      // Los errores se muestran debajo de cada campo
      this.form.markAllAsTouched();
      return;
    }

    const { full_name, email, password } = this.form.getRawValue();
    this.loading.set(true);
    try {
      await this.auth.register(email, password, full_name.trim());
      await this.showToast('Cuenta creada. ¡Bienvenido a CiudadActiva!', 'success');
      await this.nav.navigateRoot('/home');
    } catch (error) {
      await this.showToast(authErrorMessage(error), 'danger');
    } finally {
      this.loading.set(false);
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toast.create({ message, duration: 2500, color });
    await toast.present();
  }
}
