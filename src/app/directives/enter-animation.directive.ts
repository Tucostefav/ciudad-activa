import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { AnimationController } from '@ionic/angular';
import type { Animation } from '@ionic/angular';

export type EnterMode = 'children' | 'self';

const DURATION_MS = 380;
const STAGGER_MS = 45;
const MAX_STAGGERED = 8;
const OFFSET_PX = 16;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Animación de entrada con la API de Ionic (AnimationController).
//  - "children" (por defecto): los hijos directos del elemento aparecen uno tras otro
//    cada vez que se entra a la pantalla (también al volver a una pestaña).
//  - "self": el propio elemento aparece deslizándose al crearse, por ejemplo cada
//    tarjeta de una lista; el retraso depende de su posición.
// Si el sistema pide menos movimiento (prefers-reduced-motion) no se anima nada.
// No se oculta nada con CSS: si la animación no corre, el contenido se ve igual.
@Directive({ selector: '[appEnter]' })
export class EnterAnimationDirective {
  readonly appEnter = input<EnterMode | ''>('');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly animations = inject(AnimationController);
  private current?: Animation;
  private lastPlayed = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.mode() === 'self') {
        this.play();
      }
      // Las páginas de Ionic emiten ionViewWillEnter como evento del DOM en su
      // elemento raíz: el hijo directo del ion-router-outlet
      const page = this.host.closest('ion-router-outlet > *');
      if (!page) {
        this.play();
        return;
      }
      const onEnter = (): void => this.play();
      page.addEventListener('ionViewWillEnter', onEnter);
      destroyRef.onDestroy(() => page.removeEventListener('ionViewWillEnter', onEnter));

      // Si la página ya estaba en pantalla cuando se creó el elemento, anima igual
      if (this.mode() === 'children' && !page.classList.contains('ion-page-hidden')) {
        this.play();
      }
    });

    destroyRef.onDestroy(() => this.current?.destroy());
  }

  private mode(): EnterMode {
    return this.appEnter() || 'children';
  }

  private play(): void {
    if (prefersReducedMotion()) {
      return;
    }
    // Evita repetirla si dos avisos llegan casi a la vez (creación y entrada)
    const now = Date.now();
    if (now - this.lastPlayed < 400) {
      return;
    }
    this.lastPlayed = now;

    const targets = this.mode() === 'self' ? [this.host] : (Array.from(this.host.children) as HTMLElement[]);
    if (targets.length === 0) {
      return;
    }
    const firstDelay = this.mode() === 'self' ? Math.min(indexInParent(this.host), MAX_STAGGERED) * STAGGER_MS : 0;

    this.current?.destroy();
    const group = this.animations.create().duration(DURATION_MS).easing(EASING).fill('backwards');
    targets.forEach((element, index) => {
      group.addAnimation(
        this.animations
          .create()
          .addElement(element)
          .delay(firstDelay + Math.min(index, MAX_STAGGERED) * STAGGER_MS)
          .fromTo('opacity', '0', '1')
          .fromTo('transform', `translateY(${OFFSET_PX}px)`, 'translateY(0)'),
      );
    });
    this.current = group;
    void group.play();
  }
}

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function indexInParent(element: HTMLElement): number {
  const parent = element.parentElement;
  return parent ? Array.from(parent.children).indexOf(element) : 0;
}
