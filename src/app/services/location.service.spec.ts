import { locationErrorReason } from './location.service';

describe('Errores de ubicación', () => {
  it('reconoce el permiso negado en el navegador (código 1)', () => {
    expect(locationErrorReason({ code: 1, message: 'User denied Geolocation' })).toBe('permission-denied');
  });

  it('reconoce el permiso negado en Android', () => {
    expect(locationErrorReason(new Error('Location permission request was denied.'))).toBe('permission-denied');
  });

  it('reconoce la ubicación apagada en Android', () => {
    expect(locationErrorReason(new Error('Location services are not enabled.'))).toBe('disabled');
    expect(locationErrorReason(new Error('Request to enable location was denied.'))).toBe('disabled');
    expect(
      locationErrorReason(
        new Error('Unable to retrieve location because device has both Network and Location turned off.'),
      ),
    ).toBe('disabled');
  });

  it('trata el tiempo agotado y otros fallos como ubicación no disponible', () => {
    expect(locationErrorReason({ code: 3, message: 'Timeout expired' })).toBe('unavailable');
    expect(locationErrorReason(new Error('Could not obtain location in time.'))).toBe('unavailable');
  });
});
