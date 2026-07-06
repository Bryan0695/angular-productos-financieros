import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
} from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { catchError, first, map, switchMap } from 'rxjs/operators';
import { ProductService } from '@core/services/product.service';

export function idExistsValidator(
  service: ProductService,
  debounceMs = 400
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value ?? '').toString().trim();
    if (!value) {
      return of(null);
    }

    return timer(debounceMs).pipe(
      switchMap(() => service.verifyId(value)),
      map((exists) => (exists ? { idExists: true } : null)),
      catchError(() => of(null)),
      first()
    );
  };
}
