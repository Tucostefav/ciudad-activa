import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AlertController,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { catchError, of } from 'rxjs';
import type { Observable } from 'rxjs';

import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { ReportSkeletonComponent } from '../../components/report-skeleton/report-skeleton.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { categoryVisual } from '../../models/category-visuals';
import { CATEGORY_DESCRIPTION_MAX, CATEGORY_NAME_MAX } from '../../models/category.model';
import type { Category, CategoryInput } from '../../models/category.model';
import { ROLE_LABELS } from '../../models/enums';
import type { UserRole } from '../../models/enums';
import { buildIndicators, countByRole } from '../../models/indicators';
import type { User } from '../../models/user.model';
import { DataService } from '../../services/data.service';
import { SessionService } from '../../services/session.service';

type Section = 'indicators' | 'users' | 'categories';

const ROLES: UserRole[] = ['citizen', 'officer', 'admin'];

// Panel del administrador: indicadores de la ciudad, roles de las cuentas
// y catálogo de categorías. Todo pasa por DataService; las reglas de Firestore
// vuelven a comprobar que quien escribe es administrador.
@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrl: './admin.page.scss',
  imports: [
    EnterAnimationDirective,
    IonHeader,
    IonToolbar,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonIcon,
    IonSearchbar,
    EmptyStateComponent,
    ReportSkeletonComponent,
  ],
})
export class AdminPage {
  private data = inject(DataService);
  private session = inject(SessionService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);

  readonly roleLabels = ROLE_LABELS;
  readonly section = signal<Section>('indicators');
  readonly search = signal('');

  readonly reports = toSignal(this.data.getReports().pipe(catchError(() => this.failed('los reportes'))));
  readonly categories = toSignal(this.data.getCategories().pipe(catchError(() => this.failed('las categorías'))));
  readonly users = toSignal(this.data.getUsers().pipe(catchError(() => this.failed('los usuarios'))));

  readonly indicators = computed(() => buildIndicators(this.reports() ?? [], this.categories() ?? []));
  readonly roles = computed(() => countByRole(this.users() ?? []));

  // Reportes por categoría, para mostrarlo en la lista de categorías
  readonly reportsPerCategory = computed(
    () =>
      Object.fromEntries(this.indicators().byCategory.map((row) => [row.key, row.count])) as Partial<
        Record<string, number>
      >,
  );

  readonly filteredUsers = computed(() => {
    const text = normalize(this.search());
    const list = this.users() ?? [];
    return text ? list.filter((u) => normalize(`${u.full_name} ${u.email}`).includes(text)) : list;
  });

  onSectionChange(value: unknown): void {
    this.section.set(value as Section);
  }

  onSearch(value: string | null | undefined): void {
    this.search.set(value ?? '');
  }

  isMe(user: User): boolean {
    return user.uid === this.session.getUid();
  }

  initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');
  }

  visual(category: Category): { icon: string; color: string } {
    return categoryVisual(category.id, category.name);
  }

  // --- Usuarios ---

  async chooseRole(user: User): Promise<void> {
    if (this.isMe(user)) return;
    const alert = await this.alert.create({
      header: 'Cambiar rol',
      subHeader: user.full_name,
      inputs: ROLES.map((role) => ({
        type: 'radio' as const,
        label: ROLE_LABELS[role],
        value: role,
        checked: role === user.role,
      })),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (role: UserRole) => {
            if (role && role !== user.role) {
              void this.changeRole(user, role);
            }
          },
        },
      ],
    });
    await alert.present();
  }

  private async changeRole(user: User, role: UserRole): Promise<void> {
    try {
      await this.data.changeRole(user.uid, role);
      // El rol se guarda en el teléfono al iniciar sesión: el cambio se ve en su próximo ingreso
      await this.showToast(
        `${user.full_name} ahora es ${ROLE_LABELS[role]}. Lo verá la próxima vez que inicie sesión.`,
        'success',
      );
    } catch {
      await this.showToast('No se pudo cambiar el rol.', 'danger');
    }
  }

  // --- Categorías ---

  async editCategory(category?: Category): Promise<void> {
    const alert = await this.alert.create({
      header: category ? 'Editar categoría' : 'Nueva categoría',
      message: 'Escribe el nombre y, si quieres, una descripción corta.',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Nombre (por ejemplo: Semáforos)',
          value: category?.name ?? '',
          attributes: { maxlength: CATEGORY_NAME_MAX },
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Descripción corta (opcional)',
          value: category?.description ?? '',
          attributes: { maxlength: CATEGORY_DESCRIPTION_MAX },
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          // Si devuelve false la alerta queda abierta para corregir
          handler: (values: { name?: string; description?: string }) => this.saveCategory(values, category),
        },
      ],
    });
    await alert.present();
  }

  private saveCategory(values: { name?: string; description?: string }, category?: Category): boolean {
    const input: CategoryInput = {
      name: (values.name ?? '').trim().replace(/\s+/g, ' '),
      description: (values.description ?? '').trim(),
    };
    if (!input.name) {
      void this.showToast('Escribe el nombre de la categoría.', 'warning');
      return false;
    }
    const repeated = (this.categories() ?? []).some(
      (c) => c.id !== category?.id && normalize(c.name) === normalize(input.name),
    );
    if (repeated) {
      void this.showToast('Ya existe una categoría con ese nombre.', 'warning');
      return false;
    }
    void this.persistCategory(input, category);
    return true;
  }

  private async persistCategory(input: CategoryInput, category?: Category): Promise<void> {
    try {
      if (category) {
        await this.data.updateCategory(category.id, input);
        await this.showToast('Categoría actualizada', 'success');
      } else {
        await this.data.createCategory(input);
        await this.showToast('Categoría creada', 'success');
      }
    } catch {
      await this.showToast('No se pudo guardar la categoría.', 'danger');
    }
  }

  // Si una lista no carga se avisa y se muestra vacía, sin romper el resto del panel
  private failed(what: string): Observable<never[]> {
    void this.showToast(`No se pudieron cargar ${what}.`, 'danger');
    return of([]);
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toast.create({ message, duration: 3000, color });
    await toast.present();
  }
}

// Minúsculas y sin tildes, para buscar y comparar nombres
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
