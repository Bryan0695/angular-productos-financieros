import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env/environment';
import { Product } from '../models/product.model';
import { ProductService } from './product.service';

const base = `${environment.apiBase}/products`;

const sample: Product = {
  id: 'abc',
  name: 'Tarjeta',
  description: 'Una tarjeta de crédito',
  logo: 'logo.png',
  date_release: '2026-01-01',
  date_revision: '2027-01-01',
};

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll desenvuelve { data } a Product[]', () => {
    let result: Product[] | undefined;
    service.getAll().subscribe((r) => (result = r));

    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush({ data: [sample] });

    expect(result).toEqual([sample]);
  });

  it('getAll devuelve [] si data es null', () => {
    let result: Product[] | undefined;
    service.getAll().subscribe((r) => (result = r));
    httpMock.expectOne(base).flush({ data: null });
    expect(result).toEqual([]);
  });

  it('getById hace GET al id', () => {
    service.getById('abc').subscribe();
    const req = httpMock.expectOne(`${base}/abc`);
    expect(req.request.method).toBe('GET');
    req.flush(sample);
  });

  it('create hace POST con el body completo', () => {
    service.create(sample).subscribe();
    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(sample);
    req.flush({ message: 'ok', data: sample });
  });

  it('update hace PUT sin id en el body', () => {
    const { id, ...changes } = sample;
    service.update(id, changes).subscribe();
    const req = httpMock.expectOne(`${base}/abc`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(changes);
    expect(req.request.body.id).toBeUndefined();
    req.flush({ message: 'ok', data: sample });
  });

  it('delete hace DELETE al id', () => {
    service.delete('abc').subscribe();
    const req = httpMock.expectOne(`${base}/abc`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'removed' });
  });

  it('verifyId consulta el endpoint de verificación', () => {
    let exists: boolean | undefined;
    service.verifyId('abc').subscribe((r) => (exists = r));
    const req = httpMock.expectOne(`${base}/verification/abc`);
    expect(req.request.method).toBe('GET');
    req.flush(true);
    expect(exists).toBe(true);
  });
});
