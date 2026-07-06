import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { Product } from '@core/models/product.model';
import { ProductService } from '@core/services/product.service';
import { ToastService } from '@core/services/toast.service';
import { ProductListComponent } from './product-list.component';

const products: Product[] = [
  { id: '1', name: 'Ahorro', description: 'Cuenta de ahorro', logo: 'a.png', date_release: '2026-01-01', date_revision: '2027-01-01' },
  { id: '2', name: 'Credito', description: 'Tarjeta de credito', logo: 'b.png', date_release: '2026-02-01', date_revision: '2027-02-01' },
  { id: '3', name: 'Hipoteca', description: 'Prestamo hipotecario', logo: 'c.png', date_release: '2026-03-01', date_revision: '2027-03-01' },
];

describe('ProductListComponent', () => {
  let fixture: ComponentFixture<ProductListComponent>;
  let component: ProductListComponent;
  let service: {
    getAll: jest.Mock;
    delete: jest.Mock;
  };
  let router: { navigate: jest.Mock };

  function setup(getAllReturn = of(products)) {
    service = { getAll: jest.fn().mockReturnValue(getAllReturn), delete: jest.fn() };
    router = { navigate: jest.fn() };

    TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        { provide: ProductService, useValue: service },
        { provide: Router, useValue: router },
        ToastService,
      ],
    });
    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('carga productos y quita el loading', () => {
    setup();
    expect(component.loading()).toBe(false);
    expect(component.products().length).toBe(3);
    expect(component.resultsCount()).toBe(3);
  });

  it('loading=true tras ngOnInit y false cuando el observable emite', () => {
    const subject = new Subject<Product[]>();
    setup(subject);

    expect(component.loading()).toBe(true);

    subject.next(products);
    subject.complete();
    expect(component.loading()).toBe(false);
    expect(component.products().length).toBe(3);
  });

  it('activa loadError cuando falla la carga', () => {
    setup(throwError(() => new Error('boom')));
    expect(component.loadError()).toBe(true);
    expect(component.loading()).toBe(false);
  });

  it('F2 — filtra por texto (nombre/descripcion/id)', () => {
    setup();
    component.onSearch('hipoteca');
    expect(component.filtered().length).toBe(1);
    expect(component.filtered()[0].id).toBe('3');
  });

  it('F3 — recorta según pageSize', () => {
    setup();
    component.onPageSizeChange(2);
    expect(component.visible().length).toBe(2);
    expect(component.resultsCount()).toBe(3);
  });

  it('F4 — navega a crear', () => {
    setup();
    component.goToCreate();
    expect(router.navigate).toHaveBeenCalledWith(['/products/new']);
  });

  it('F5 — navega a editar y cierra el menú', () => {
    setup();
    component.toggleMenu('2');
    component.goToEdit(products[1]);
    expect(router.navigate).toHaveBeenCalledWith(['/products', '2', 'edit']);
    expect(component.openMenuId()).toBeNull();
  });

  it('F6 — confirmar borrado elimina el item y notifica', () => {
    setup();
    service.delete.mockReturnValue(of({ message: 'removed' }));
    const toast = TestBed.inject(ToastService);
    const spy = jest.spyOn(toast, 'success');

    component.askDelete(products[0]);
    expect(component.productToDelete()?.id).toBe('1');

    component.confirmDelete();
    expect(service.delete).toHaveBeenCalledWith('1');
    expect(component.products().find((p) => p.id === '1')).toBeUndefined();
    expect(component.products().length).toBe(2);
    expect(component.productToDelete()).toBeNull();
    expect(spy).toHaveBeenCalled();
  });

  it('F6 — cancelar borrado no llama al servicio', () => {
    setup();
    component.askDelete(products[0]);
    component.cancelDelete();
    expect(component.productToDelete()).toBeNull();
    expect(service.delete).not.toHaveBeenCalled();
  });

  it('toggleMenu abre y cierra el mismo id', () => {
    setup();
    component.toggleMenu('1');
    expect(component.openMenuId()).toBe('1');
    component.toggleMenu('1');
    expect(component.openMenuId()).toBeNull();
  });

  it('toggleMenu con evento ancla el menú a las coords del trigger (fixed)', () => {
    setup();
    const fakeEvent = {
      currentTarget: {
        getBoundingClientRect: () => ({ bottom: 100, right: 300 } as DOMRect),
      },
    } as unknown as MouseEvent;

    component.toggleMenu('1', fakeEvent);

    expect(component.openMenuId()).toBe('1');
    expect(component.menuPos()).toEqual({ top: 104, left: 150 });
  });

  it('scroll/resize cierra el menú abierto y limpia la posición', () => {
    setup();
    component.toggleMenu('1');
    expect(component.openMenuId()).toBe('1');

    component.onViewportChange();

    expect(component.openMenuId()).toBeNull();
    expect(component.menuPos()).toBeNull();
  });

  describe('fallback de logo', () => {
    it('getInitials devuelve hasta 2 iniciales en mayúsculas', () => {
      setup();
      expect(component.getInitials('Interbank Global')).toBe('IG');
      expect(component.getInitials('  juan  gabriel  perez ')).toBe('JG');
      expect(component.getInitials('Ahorro')).toBe('A');
    });

    it('onLogoError marca sólo la fila afectada', () => {
      setup();
      component.onLogoError('2');
      expect(component.logoErrors()['2']).toBe(true);
      expect(component.logoErrors()['1']).toBeUndefined();
    });

    it('al fallar la carga de la imagen muestra el avatar con iniciales', () => {
      setup();
      const firstImg: HTMLImageElement =
        fixture.nativeElement.querySelector('img.logo');
      expect(firstImg).toBeTruthy();

      firstImg.dispatchEvent(new Event('error'));
      fixture.detectChanges();

      const fallback: HTMLElement =
        fixture.nativeElement.querySelector('.avatar-fallback');
      expect(fallback).toBeTruthy();
      expect(fallback.textContent?.trim()).toBe('A');
      expect(
        fixture.nativeElement.querySelectorAll('img.logo').length
      ).toBe(products.length - 1);
    });
  });
});
