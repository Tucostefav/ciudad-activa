import type { Timestamp } from '@angular/fire/firestore';

import type { Report, ReportStatus } from './reporte.model';
import type { StatusHistory } from './status-history.model';

export interface TimelineStep {
  status: ReportStatus;
  at?: Timestamp;
  by?: string;
}

// Arma el seguimiento del reporte. El historial solo guarda los cambios que hace el
// funcionario: la creación sale de created_at y la cancelación del propio reporte.
// reporter es cómo se muestra a quien reportó (ver reporterLabel).
export function buildTimeline(report: Report, history: StatusHistory[], reporter = report.owner_name): TimelineStep[] {
  const steps: TimelineStep[] = [{ status: 'received', at: report.created_at, by: reporter }];
  for (const item of history) {
    steps.push({ status: item.new_status, at: item.changed_at, by: item.changed_by_name });
  }
  if (report.status === 'cancelled') {
    steps.push({ status: 'cancelled', at: report.updated_at, by: reporter });
  }
  return steps;
}
