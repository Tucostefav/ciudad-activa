import { Component, computed, inject } from '@angular/core';
import { IonContent, IonIcon, NavController } from '@ionic/angular';

import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { ROLE_LABELS } from '../../models/enums';
import { AuthService } from '../../services/auth.service';
import { SessionService } from '../../services/session.service';

// Datos de la cuenta y cierre de sesión
@Component({
  selector: 'app-profile',
  template: `
    <ion-content>
      @if (user(); as u) {
        <div class="hero" appEnter="self">
          <div class="avatar">{{ initials() }}</div>
          <h1>{{ u.full_name }}</h1>
          <span class="role"
            ><ion-icon name="shield-checkmark-outline" aria-hidden="true"></ion-icon>{{ roleLabels[u.role] }}</span
          >
        </div>

        <div class="page-body" appEnter>
          <p class="section-title">Cuenta</p>
          <div class="app-card list">
            <div class="row">
              <span class="icon-badge"><ion-icon name="mail-outline" aria-hidden="true"></ion-icon></span>
              <span><small>Correo</small>{{ u.email }}</span>
            </div>
          </div>

          <p class="section-title">Información</p>
          <a class="app-card list row link" href="/privacy-policy.html" target="_blank" rel="noopener">
            <span class="icon-badge" style="--badge-color: var(--ion-color-secondary)">
              <ion-icon name="document-text-outline" aria-hidden="true"></ion-icon>
            </span>
            <span>Política de privacidad</span>
            <ion-icon class="chevron" name="chevron-forward" aria-hidden="true"></ion-icon>
          </a>

          <button type="button" class="app-card list row link logout" (click)="logout()">
            <span class="icon-badge" style="--badge-color: var(--ion-color-danger)">
              <ion-icon name="log-out-outline" aria-hidden="true"></ion-icon>
            </span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .hero {
      text-align: center;
      padding: calc(env(safe-area-inset-top) + 40px) 20px 8px;
    }
    .avatar {
      width: 88px;
      height: 88px;
      margin: 0 auto 14px;
      border-radius: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      font-weight: 800;
      color: #fff;
      background: var(--ion-color-primary);
    }
    h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
    }
    .role {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 6px;
      color: var(--app-text-muted);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 14px;
      width: 100%;
      font: inherit;
      text-align: left;
      color: inherit;
      text-decoration: none;
    }
    small {
      display: block;
      font-size: 12px;
      color: var(--app-text-muted);
    }
    .link span:nth-child(2) {
      flex: 1;
      font-weight: 600;
    }
    .chevron {
      color: var(--app-text-muted);
    }
    .logout {
      margin-top: 12px;
      color: var(--ion-color-danger);
      cursor: pointer;
    }
  `,
  imports: [EnterAnimationDirective, IonContent, IonIcon],
})
export class ProfilePage {
  private auth = inject(AuthService);
  private session = inject(SessionService);
  private nav = inject(NavController);

  readonly user = this.session.current;
  readonly roleLabels = ROLE_LABELS;

  readonly initials = computed(() =>
    (this.user()?.full_name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join(''),
  );

  async logout(): Promise<void> {
    await this.auth.logout();
    // navigateRoot vacía la pila: las pestañas se crean de nuevo con el próximo usuario
    await this.nav.navigateRoot('/login');
  }
}
