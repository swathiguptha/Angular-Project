import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { Product } from './product.model';

@Injectable({ providedIn: 'root' })
export class ProductApi {
  private http = inject(HttpClient);
  private base = 'https://dummyjson.com/products';

  search(q: string) {
    return this.http
      .get<{ products: Product[] }>(`${this.base}/search`, { params: { q } })
      .pipe(map(res => res.products));
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  getByCategory(category: string) {
    return this.http
      .get<{ products: Product[] }>(`${this.base}/category/${category}`)
      .pipe(map(res => res.products));
  }
}
