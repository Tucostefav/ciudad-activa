import type { Category } from './category.model';
import { ROLE_LABELS, STATUS_COLORS, STATUS_LABELS } from './enums';
import type { UserRole } from './enums';
import type { Report, ReportStatus } from './reporte.model';
import type { User } from './user.model';

export interface CountRow {
  key: string;
  label: string;
  count: number;
  percent: number; // parte del total, de 0 a 100 (para dibujar la barra)
  color?: string;
}

export interface ReportIndicators {
  total: number;
  open: number; // recibidos, en revisión o en atención
  resolved: number;
  resolutionRate: number; // resueltos sobre los que no se cancelaron, de 0 a 100
  byStatus: CountRow[];
  byCategory: CountRow[];
}

const STATUS_ORDER: ReportStatus[] = ['received', 'in_review', 'in_progress', 'resolved', 'rejected', 'cancelled'];
const OPEN_STATUS: ReportStatus[] = ['received', 'in_review', 'in_progress'];
const ROLE_ORDER: UserRole[] = ['citizen', 'officer', 'admin'];

const percentOf = (count: number, total: number): number => (total === 0 ? 0 : Math.round((count * 100) / total));

// Indicadores del panel del administrador. Se calculan en el teléfono a partir de
// los reportes que ya llegan en tiempo real, sin consultas extra a Firestore.
export function buildIndicators(reports: Report[], categories: Category[]): ReportIndicators {
  const total = reports.length;
  const countStatus = (status: ReportStatus): number => reports.filter((r) => r.status === status).length;

  const resolved = countStatus('resolved');
  const notCancelled = total - countStatus('cancelled');

  const byStatus = STATUS_ORDER.map((status) => {
    const count = countStatus(status);
    return {
      key: status,
      label: STATUS_LABELS[status],
      count,
      percent: percentOf(count, total),
      color: STATUS_COLORS[status],
    };
  });

  // Todas las categorías aparecen, aunque no tengan reportes; las más usadas primero
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const perCategory = new Map<string, number>(categories.map((c) => [c.id, 0]));
  for (const report of reports) {
    perCategory.set(report.category_id, (perCategory.get(report.category_id) ?? 0) + 1);
  }
  const byCategory = Array.from(perCategory, ([key, count]) => ({
    key,
    label: names.get(key) ?? key,
    count,
    percent: percentOf(count, total),
  })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));

  return {
    total,
    open: reports.filter((r) => OPEN_STATUS.includes(r.status)).length,
    resolved,
    resolutionRate: percentOf(resolved, notCancelled),
    byStatus,
    byCategory,
  };
}

// Cuántas cuentas hay de cada rol
export function countByRole(users: User[]): CountRow[] {
  return ROLE_ORDER.map((role) => {
    const count = users.filter((u) => u.role === role).length;
    return { key: role, label: ROLE_LABELS[role], count, percent: percentOf(count, users.length) };
  });
}
