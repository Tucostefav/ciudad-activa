import type { Report } from './reporte.model';
import { ANONYMOUS_REPORTER, reporterLabel } from './reporter';

const report: Report = {
  id: 'r1',
  owner_uid: 'u1',
  owner_name: 'Ana Pérez',
  category_id: 'baches',
  title: 'Hueco en la calle',
  latitude: 8.98,
  longitude: -79.52,
  status: 'received',
};

describe('Quién reportó', () => {
  it('al dueño le dice "Tú"', () => {
    expect(reporterLabel(report, { uid: 'u1', role: 'citizen' })).toBe('Tú');
  });

  it('a otro ciudadano no le muestra el nombre', () => {
    expect(reporterLabel(report, { uid: 'u2', role: 'citizen' })).toBe(ANONYMOUS_REPORTER);
  });

  it('al funcionario y al administrador sí les muestra el nombre', () => {
    expect(reporterLabel(report, { uid: 'o1', role: 'officer' })).toBe('Ana Pérez');
    expect(reporterLabel(report, { uid: 'a1', role: 'admin' })).toBe('Ana Pérez');
  });
});
