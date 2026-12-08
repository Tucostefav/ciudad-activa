import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ActionSheetController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { map } from 'rxjs';

import { LocationMapComponent } from '../../components/location-map/location-map.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { type CategoryVisual, categoryVisual } from '../../models/category-visuals';
import type { NewReportImage } from '../../models/report-image.model';
import { DataService } from '../../services/data.service';
import { LocationError, type LocationErrorReason, LocationService } from '../../services/location.service';
import { CameraPermissionDeniedError, PhotoService, type PhotoSource } from '../../services/photo.service';
import { SessionService } from '../../services/session.service';

const LOCATION_MESSAGES: Record<LocationErrorReason, string> = {
  'permission-denied': 'Permite el acceso a la ubicación en los ajustes del teléfono o escríbela a mano.',
  disabled: 'Activa la ubicación (GPS) del teléfono o escríbela a mano.',
  unavailable: 'No se pudo obtener la ubicación. Escríbela a mano.',
};

@Component({
  selector: 'app-reports-form',
  templateUrl: './reports-form.page.html',
  styleUrls: ['./reports-form.page.scss'],
  imports: [
    EnterAnimationDirective,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonFooter,
    IonButton,
    IonIcon,
    IonSpinner,
    LocationMapComponent,
  ],
})
export class ReportsFormPage {
  private fb = inject(FormBuilder);
  private data = inject(DataService);
  private session = inject(SessionService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private actionSheet = inject(ActionSheetController);
  private photos = inject(PhotoService);
  private location = inject(LocationService);

  readonly categories = toSignal(this.data.getCategories(), { initialValue: [] });
  readonly saving = signal(false);
  readonly locating = signal(false);
  readonly loadingPhoto = signal(false);
  // Muestra los campos para escribir latitud y longitud a mano
  readonly showManual = signal(false);
  // Foto ya comprimida, lista para guardarse con el reporte
  readonly photo = signal<NewReportImage | null>(null);
  readonly photoPreview = computed(() => {
    const photo = this.photo();
    return photo ? `data:${photo.content_type};base64,${photo.data}` : null;
  });

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(80)]],
    category_id: ['', Validators.required],
    description: ['', Validators.maxLength(500)],
    latitude: [null as number | null, [Validators.required, Validators.min(-90), Validators.max(90)]],
    longitude: [null as number | null, [Validators.required, Validators.min(-180), Validators.max(180)]],
  });

  // Coordenadas válidas escritas o tomadas del GPS, para mostrarlas en el mapa
  readonly coords = toSignal(
    this.form.valueChanges.pipe(
      map(() => {
        const { latitude, longitude } = this.form.controls;
        return latitude.valid && longitude.valid
          ? { latitude: Number(latitude.value), longitude: Number(longitude.value) }
          : null;
      }),
    ),
    { initialValue: null },
  );

  // Valor del formulario como signal, para que el progreso se recalcule al escribir
  private readonly formValue = toSignal(this.form.valueChanges);

  // Qué datos obligatorios ya están completos (categoría, título y ubicación)
  readonly steps = computed(() => {
    this.formValue();
    const { category_id, title, latitude, longitude } = this.form.controls;
    return {
      category: category_id.valid,
      title: title.valid && !!title.value?.trim(),
      location: latitude.valid && longitude.valid,
    };
  });

  readonly completed = computed(() => Object.values(this.steps()).filter(Boolean).length);

  // El error se muestra solo después de que el usuario tocó el campo o intentó enviar
  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  visualOf(id: string, name: string): CategoryVisual {
    return categoryVisual(id, name);
  }

  selectCategory(id: string): void {
    this.form.controls.category_id.setValue(id);
    this.form.controls.category_id.markAsTouched();
  }

  // La foto es opcional: el usuario elige si la toma con la cámara o la busca en la galería
  async choosePhoto(): Promise<void> {
    const sheet = await this.actionSheet.create({
      header: 'Foto de la incidencia',
      buttons: [
        { text: 'Tomar foto', icon: 'camera-outline', handler: () => void this.loadPhoto('camera') },
        { text: 'Elegir de la galería', icon: 'images-outline', handler: () => void this.loadPhoto('gallery') },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  removePhoto(): void {
    this.photo.set(null);
  }

  private async loadPhoto(source: PhotoSource): Promise<void> {
    this.loadingPhoto.set(true);
    try {
      const photo = await this.photos.pick(source);
      if (photo) {
        this.photo.set(photo);
      }
    } catch (error) {
      if (error instanceof CameraPermissionDeniedError) {
        await this.showToast('Permite el uso de la cámara en los ajustes del teléfono para tomar la foto.', 'warning');
      } else {
        await this.showToast('No se pudo cargar la foto. Intenta con otra.', 'danger');
      }
    } finally {
      this.loadingPhoto.set(false);
    }
  }

  // Toma la ubicación del dispositivo. En Android el plugin Geolocation pide el permiso
  // nativo; si el usuario lo niega o el GPS está apagado, puede escribirla a mano.
  async useMyLocation(): Promise<void> {
    this.locating.set(true);
    try {
      const { latitude, longitude } = await this.location.getCurrentPosition();
      this.form.patchValue({ latitude, longitude });
    } catch (error) {
      const reason = error instanceof LocationError ? error.reason : 'unavailable';
      // Sin GPS, se abren los campos para escribirla a mano
      this.showManual.set(true);
      await this.showToast(LOCATION_MESSAGES[reason], 'warning');
    } finally {
      this.locating.set(false);
    }
  }

  async submit(): Promise<void> {
    const user = this.session.current();
    if (this.form.invalid || !user || !this.steps().title) {
      this.form.markAllAsTouched();
      // Lleva al usuario al primer paso que le falta
      setTimeout(
        () =>
          document
            .querySelector('app-reports-form .field-error')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        50,
      );
      await this.showToast('Completa la categoría, el título y la ubicación.', 'warning');
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    try {
      await this.data.createReport(
        {
          title: value.title!.trim(),
          category_id: value.category_id!,
          description: value.description?.trim() ?? '',
          latitude: Number(value.latitude),
          longitude: Number(value.longitude),
        },
        user,
        this.photo() ?? undefined,
      );
      await this.showToast('Reporte enviado con éxito', 'success');
      this.form.reset();
      this.photo.set(null);
      await this.nav.navigateBack('/reports');
    } catch {
      await this.showToast('No se pudo guardar el reporte. Intenta de nuevo.', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    // El aviso aparece encima del botón de enviar, sin taparlo
    const toast = await this.toast.create({ message, duration: 2500, color, positionAnchor: 'submit-bar' });
    await toast.present();
  }
}
