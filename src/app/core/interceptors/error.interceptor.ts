import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export function toFriendlyMessage(error: HttpErrorResponse): string {
  if (error.status === 0 || error.error instanceof ProgressEvent) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
  }

  const backendMsg =
    typeof error.error === 'string'
      ? error.error
      : (error.error?.message as string | undefined);

  switch (error.status) {
    case 400:
      return backendMsg || 'Solicitud inválida.';
    case 404:
      return backendMsg || 'Recurso no encontrado.';
    case 409:
      return backendMsg || 'El registro ya existe.';
    case 500:
      return 'Error interno del servidor. Intenta nuevamente más tarde.';
    default:
      return backendMsg || `Error inesperado (código ${error.status}).`;
  }
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const friendly = toFriendlyMessage(error);
      toast.error(friendly);
      return throwError(() => ({ ...error, friendlyMessage: friendly }));
    })
  );
};
