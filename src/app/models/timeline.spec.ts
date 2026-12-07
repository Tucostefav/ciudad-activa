import type { Report } from './reporte.model';
import type { StatusHistory } from './status-history.model';
import { buildTimeline } from './timeline';

const report: Report = {
  id: 'r1',
  owner_uid: 'u1',
  owner_name: 'Ana Pérez',
  category_id: 'baches',
  title: 'Hueco en la calle',
  latitude: 8.98,
  longitude: -79.52,
  status: 'in_progress',
};

const change = (id: string, from: StatusHistory['old_status'], to: StatusHistory['new_status']): StatusHistory => ({
  id,
  report_id: 'r1',
  old_status: from,
  new_status: to,
  changed_by_user_id: 'o1',
  changed_by_name: 'Marta Ríos',
});

describe('Seguimiento del reporte', () => {
  it('empieza siempre en recibido, a nombre de quien lo reportó', () => {
    const steps = buildTimeline({ ...report, status: 'received' }, []);
    expect(steps).toEqual([{ status: 'received', at: undefined, by: 'Ana Pérez' }]);
  });

  it('agrega los cambios del funcionario en orden', () => {
    const steps = buildTimeline(report, [
      change('h1', 'received', 'in_review'),
      change('h2', 'in_review', 'in_progress'),
    ]);
    expect(steps.map((s) => s.status)).toEqual(['received', 'in_review', 'in_progress']);
    expect(steps[2].by).toBe('Marta Ríos');
  });

  it('muestra la cancelación aunque no quede en el historial', () => {
    const steps = buildTimeline({ ...report, status: 'cancelled' }, []);
    expect(steps.map((s) => s.status)).toEqual(['received', 'cancelled']);
  });
});
