import { hidesTabBar, reportDetailUrl, tabsForRole } from './tabs';

describe('Pestañas por rol', () => {
  it('el ciudadano ve sus reportes y no la gestión', () => {
    const tabs = tabsForRole('citizen').map((t) => t.tab);
    expect(tabs).toEqual(['home', 'reports', 'map', 'profile']);
  });

  it('el funcionario ve los reportes entrantes y no "Mis reportes"', () => {
    const tabs = tabsForRole('officer').map((t) => t.tab);
    expect(tabs).toContain('management');
    expect(tabs).not.toContain('reports');
    expect(tabs).not.toContain('admin');
  });

  it('sin sesión no hay pestañas', () => {
    expect(tabsForRole(null)).toEqual([]);
  });

  it('abre el detalle dentro de la pestaña del rol', () => {
    expect(reportDetailUrl('citizen', 'r1')).toEqual(['/reports', 'r1']);
    expect(reportDetailUrl('officer', 'r1')).toEqual(['/management', 'r1']);
    expect(reportDetailUrl('admin', 'r1')).toEqual(['/map', 'r1']);
  });

  it('esconde la barra solo al crear un reporte', () => {
    expect(hidesTabBar('/reports/new')).toBe(true);
    expect(hidesTabBar('/reports/new?x=1')).toBe(true);
    expect(hidesTabBar('/reports')).toBe(false);
    expect(hidesTabBar('/reports/abc123')).toBe(false);
  });
});
