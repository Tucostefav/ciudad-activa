import type { UserRole } from '../../models/enums';

export interface AppTab {
  tab: string; // primer segmento de la ruta (/home, /reports...)
  label: string;
  icon: string; // icono cuando la pestaña está activa
  iconOutline: string; // icono cuando no lo está
}

const HOME: AppTab = { tab: 'home', label: 'Inicio', icon: 'home', iconOutline: 'home-outline' };
const MAP: AppTab = { tab: 'map', label: 'Mapa', icon: 'map', iconOutline: 'map-outline' };
const PROFILE: AppTab = { tab: 'profile', label: 'Perfil', icon: 'person', iconOutline: 'person-outline' };

// Pestañas de la barra inferior según el rol de la sesión
const TABS_BY_ROLE: Record<UserRole, AppTab[]> = {
  citizen: [
    HOME,
    { tab: 'reports', label: 'Reportes', icon: 'document-text', iconOutline: 'document-text-outline' },
    MAP,
    PROFILE,
  ],
  officer: [
    HOME,
    { tab: 'management', label: 'Entrantes', icon: 'clipboard', iconOutline: 'clipboard-outline' },
    MAP,
    PROFILE,
  ],
  admin: [HOME, { tab: 'admin', label: 'Admin', icon: 'settings', iconOutline: 'settings-outline' }, MAP, PROFILE],
};

export function tabsForRole(role: UserRole | null | undefined): AppTab[] {
  return role ? TABS_BY_ROLE[role] : [];
}

// Ruta del detalle de un reporte dentro de la pestaña que corresponde al rol
export function reportDetailUrl(role: UserRole | null | undefined, id: string): string[] {
  switch (role) {
    case 'citizen':
      return ['/reports', id];
    case 'officer':
      return ['/management', id];
    default:
      return ['/map', id];
  }
}

// Pantallas de pantalla completa, sin la barra de pestañas
export function hidesTabBar(url: string): boolean {
  return url.split(/[?#]/)[0].endsWith('/reports/new');
}
