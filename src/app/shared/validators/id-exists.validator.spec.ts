import { fakeAsync, tick } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { ValidationErrors } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ProductService } from '@core/services/product.service';
import { idExistsValidator } from './id-exists.validator';

function runValidator(
  service: Partial<ProductService>,
  value: string
): { result?: ValidationErrors | null } {
  const box: { result?: ValidationErrors | null } = {};
  const validator = idExistsValidator(service as ProductService, 400);
  (validator(new FormControl(value)) as any).subscribe(
    (r: ValidationErrors | null) => (box.result = r)
  );
  return box;
}

describe('idExistsValidator', () => {
  it('devuelve null inmediatamente si el valor está vacío', () => {
    const service = { verifyId: jest.fn() };
    const box = runValidator(service, '');
    expect(box.result).toBeNull();
    expect(service.verifyId).not.toHaveBeenCalled();
  });

  it('marca idExists cuando el id ya existe (tras el debounce)', fakeAsync(() => {
    const service = { verifyId: jest.fn().mockReturnValue(of(true)) };
    const box = runValidator(service, 'abc');
    expect(box.result).toBeUndefined();
    tick(400);
    expect(service.verifyId).toHaveBeenCalledWith('abc');
    expect(box.result).toEqual({ idExists: true });
  }));

  it('devuelve null cuando el id está libre', fakeAsync(() => {
    const service = { verifyId: jest.fn().mockReturnValue(of(false)) };
    const box = runValidator(service, 'free');
    tick(400);
    expect(box.result).toBeNull();
  }));

  it('devuelve null (no bloquea) ante error de red', fakeAsync(() => {
    const service = {
      verifyId: jest.fn().mockReturnValue(throwError(() => new Error('down'))),
    };
    const box = runValidator(service, 'x');
    tick(400);
    expect(box.result).toBeNull();
  }));
});
