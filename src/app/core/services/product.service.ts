import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env/environment';
import {
  Product,
  ProductListResponse,
  ProductMutationResponse,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBase}/products`;

  getAll(): Observable<Product[]> {
    return this.http
      .get<ProductListResponse>(this.baseUrl)
      .pipe(map((res) => res?.data ?? []));
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  create(product: Product): Observable<ProductMutationResponse> {
    return this.http.post<ProductMutationResponse>(this.baseUrl, product);
  }

  update(
    id: string,
    changes: Omit<Product, 'id'>
  ): Observable<ProductMutationResponse> {
    return this.http.put<ProductMutationResponse>(
      `${this.baseUrl}/${encodeURIComponent(id)}`,
      changes
    );
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.baseUrl}/${encodeURIComponent(id)}`
    );
  }

  verifyId(id: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${this.baseUrl}/verification/${encodeURIComponent(id)}`
    );
  }
}
