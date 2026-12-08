import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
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
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [
    EnterAnimationDirective,
    ReactiveFormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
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
  readonly showPassword = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  // El error se muestra solo después de tocar el campo o intentar enviar
  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  ionViewWillEnter(): void {
    // Si ya hay sesión guardada no tiene sentido mostrar el login
    if (this.session.isLoggedIn()) {
      void this.nav.navigateRoot('/home');
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      // Los errores se muestran debajo de cada campo
      this.form.markAllAsTouched();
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
