import type { Category } from './category.model';
import { buildIndicators, countByRole } from './indicators';
import type { Report, ReportStatus } from './reporte.model';
import type { User } from './user.model';

const report = (id: string, status: ReportStatus, category_id: string): Report => ({
  id,
  owner_uid: 'u1',
  owner_name: 'Ana Pérez',
  category_id,
  title: 'Reporte',
  latitude: 8.98,
  longitude: -79.52,
  status,
});

const categories: Category[] = [
  { id: 'baches', name: 'Baches' },
  { id: 'alumbrado', name: 'Alumbrado público' },
  { id: 'basura', name: 'Basura' },
];

describe('Indicadores del administrador', () => {
  const reports = [
    report('r1', 'received', 'baches'),
    report('r2', 'in_progress', 'baches'),
    report('r3', 'resolved', 'alumbrado'),
    report('r4', 'cancelled', 'baches'),
    report('r5', 'rejected', 'alumbrado'),
  ];

  it('cuenta el total, los abiertos y los resueltos', () => {
    const result = buildIndicators(reports, categories);
    expect(result.total).toBe(5);
    expect(result.open).toBe(2);
    expect(result.resolved).toBe(1);
  });

  it('la tasa de resolución no cuenta los cancelados', () => {
    // 1 resuelto de 4 que no se cancelaron
    expect(buildIndicators(reports, categories).resolutionRate).toBe(25);
  });

  it('muestra todas las categorías, las más usadas primero', () => {
    const rows = buildIndicators(reports, categories).byCategory;
    expect(rows.map((r) => [r.label, r.count])).toEqual([
      ['Baches', 3],
      ['Alumbrado público', 2],
      ['Basura', 0],
    ]);
    expect(rows[0].percent).toBe(60);
  });

  it('sin reportes todo queda en cero', () => {
    const result = buildIndicators([], categories);
    expect(result.total).toBe(0);
    expect(result.resolutionRate).toBe(0);
    expect(result.byStatus.every((row) => row.count === 0 && row.percent === 0)).toBe(true);
  });

  it('cuenta las cuentas por rol', () => {
    const users = [
      { uid: 'a', role: 'citizen' },
      { uid: 'b', role: 'citizen' },
      { uid: 'c', role: 'officer' },
      { uid: 'd', role: 'admin' },
    ] as User[];
    expect(countByRole(users).map((r) => r.count)).toEqual([2, 1, 1]);
  });
});
