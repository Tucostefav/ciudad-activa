import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';

import { authErrorMessage } from '../../services/auth-errors';
import { AuthService } from '../../services/auth.service';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonIcon,
    IonButton,
    IonSpinner,
  ],
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private session = inject(SessionService);
  private nav = inject(NavController);
  private toast = inject(ToastController);

  readonly loading = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  ionViewWillEnter(): void {
    // Si ya hay sesión guardada no tiene sentido mostrar el login
    if (this.session.isLoggedIn()) {
      void this.nav.navigateRoot('/home');
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.showToast('Revisa el correo y la contraseña (mínimo 6 caracteres).', 'warning');
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    try {
      await this.auth.login(email, password);
      this.form.reset();
      // navigateRoot arma de cero las pestañas con el rol de esta sesión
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
