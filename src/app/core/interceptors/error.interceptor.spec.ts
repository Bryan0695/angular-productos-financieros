import { HttpErrorResponse } from '@angular/common/http';
import { toFriendlyMessage } from './error.interceptor';

const err = (init: { status: number; error?: unknown; statusText?: string }) =>
  new HttpErrorResponse({
    status: init.status,
    error: init.error,
    statusText: init.statusText ?? 'Error',
  });

describe('toFriendlyMessage', () => {
  it('status 0 => mensaje de conexión', () => {
    expect(toFriendlyMessage(err({ status: 0 }))).toContain(
      'No se pudo conectar'
    );
  });

  it('400 usa el mensaje del backend (objeto)', () => {
    expect(
      toFriendlyMessage(err({ status: 400, error: { message: 'Duplicado' } }))
    ).toBe('Duplicado');
  });

  it('400 usa el mensaje del backend (string)', () => {
    expect(toFriendlyMessage(err({ status: 400, error: 'Bad id' }))).toBe(
      'Bad id'
    );
  });

  it('404 sin mensaje => texto por defecto', () => {
    expect(toFriendlyMessage(err({ status: 404, error: {} }))).toBe(
      'Recurso no encontrado.'
    );
  });

  it('500 => mensaje genérico de servidor', () => {
    expect(toFriendlyMessage(err({ status: 500 }))).toContain(
      'Error interno del servidor'
    );
  });

  it('status desconocido => incluye el código', () => {
    expect(toFriendlyMessage(err({ status: 418, error: {} }))).toContain('418');
  });
});
