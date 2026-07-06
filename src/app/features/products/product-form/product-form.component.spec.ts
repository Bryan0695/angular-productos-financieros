import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  flush,
  tick,
} from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { Product } from '@core/models/product.model';
import { ProductService } from '@core/services/product.service';
import { ToastService } from '@core/services/toast.service';
import { ProductFormComponent } from './product-form.component';

const validValues = {
  id: 'abc12',
  name: 'Nombre valido',
  description: 'Descripcion suficientemente larga',
  logo: 'logo.png',
  date_release: '2030-06-15',
  date_revision: '2031-06-15',
};

const existing: Product = {
  id: '5',
  name: 'Producto existente',
  description: 'Descripcion existente larga',
  logo: 'x.png',
  date_release: '2030-01-01',
  date_revision: '2031-01-01',
};

function configure(paramId: string | null, service: Partial<ProductService>) {
  const router = { navigate: jest.fn() };
  TestBed.configureTestingModule({
    imports: [ProductFormComponent],
    providers: [
      { provide: ProductService, useValue: service },
      { provide: Router, useValue: router },
      ToastService,
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: { get: () => paramId } } },
      },
    ],
  });
  const fixture: ComponentFixture<ProductFormComponent> =
    TestBed.createComponent(ProductFormComponent);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, router };
}

describe('ProductFormComponent — modo CREAR', () => {
  it('inicia en modo creación con el form inválido', () => {
    const { component } = configure(null, {
      verifyId: jest.fn().mockReturnValue(of(false)),
    });
    expect(component.isEdit()).toBe(false);
    expect(component.form.invalid).toBe(true);
  });

  it('con valores válidos permite enviar y crea el producto', fakeAsync(() => {
    const create = jest.fn().mockReturnValue(of({ message: 'ok', data: validValues }));
    const { component, router } = configure(null, {
      verifyId: jest.fn().mockReturnValue(of(false)),
      create,
    });

    component.form.patchValue(validValues);
    tick(400);

    expect(component.form.valid).toBe(true);
    component.submit();

    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0]).toMatchObject({ id: 'abc12' });
    expect(router.navigate).toHaveBeenCalledWith(['/products']);

    flush();
  }));

  it('marca oneYearAfter si la revisión no es un año después', () => {
    const { component } = configure(null, {
      verifyId: jest.fn().mockReturnValue(of(false)),
    });
    component.form.patchValue({
      ...validValues,
      date_revision: '2031-06-16',
    });
    expect(component.form.hasError('oneYearAfter')).toBe(true);
  });

  it('envía el logo sin espacios sobrantes aunque el usuario los escriba', fakeAsync(() => {
    const create = jest
      .fn()
      .mockReturnValue(of({ message: 'ok', data: validValues }));
    const { component } = configure(null, {
      verifyId: jest.fn().mockReturnValue(of(false)),
      create,
    });

    component.form.patchValue({ ...validValues, logo: '  banco  ' });
    tick(400);
    component.submit();

    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].logo).toBe('banco');

    flush();
  }));

  it('reset limpia el formulario', () => {
    const { component } = configure(null, {
      verifyId: jest.fn().mockReturnValue(of(false)),
    });
    component.form.patchValue(validValues);
    component.reset();
    expect(component.form.controls.name.value).toBeNull();
  });
});

describe('ProductFormComponent — modo EDITAR', () => {
  it('precarga datos, deshabilita el id y actualiza sin id en el body', () => {
    const update = jest.fn().mockReturnValue(of({ message: 'ok', data: existing }));
    const { component, router } = configure('5', {
      getById: jest.fn().mockReturnValue(of(existing)),
      update,
    });

    expect(component.isEdit()).toBe(true);
    expect(component.form.controls.id.disabled).toBe(true);
    expect(component.form.controls.name.value).toBe('Producto existente');

    component.submit();

    expect(update).toHaveBeenCalledTimes(1);
    const [idArg, bodyArg] = update.mock.calls[0];
    expect(idArg).toBe('5');
    expect((bodyArg as Record<string, unknown>)['id']).toBeUndefined();
    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });
});
