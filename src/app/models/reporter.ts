import type { UserRole } from './enums';
import type { Report } from './reporte.model';

export const ANONYMOUS_REPORTER = 'Un ciudadano';

export interface Viewer {
  uid: string | null;
  role: UserRole | null;
}

// Cómo se muestra a quien hizo el reporte. Todos ven los reportes de la ciudad, pero
// la app solo muestra el nombre a su dueño ("Tú") y al funcionario o administrador.
export function reporterLabel(report: Report, viewer: Viewer): string {
  if (viewer.uid && report.owner_uid === viewer.uid) {
    return 'Tú';
  }
  if (viewer.role === 'officer' || viewer.role === 'admin') {
    return report.owner_name;
  }
  return ANONYMOUS_REPORTER;
}
