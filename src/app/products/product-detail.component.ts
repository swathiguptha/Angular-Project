import { Component, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { ProductApi } from './product.api';
import { ProductStore } from './product.store';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [AsyncPipe, RouterLink, CurrencyPipe],
  template: `
    <a routerLink="/products">← Back</a>
    @if (vm$ | async; as vm) {
      <h2>{{ vm.product.title }} - {{ vm.product.price | currency }}</h2>
      <img [src]="vm.product.thumbnail" width="150" alt="" />
      <div><button (click)="store.addToCart(vm.product)">Add to cart</button></div>

      <h3>Related in {{ vm.product.category }}</h3>
      @for (r of vm.related; track r.id) {
        <div><a [routerLink]="['/products', r.id]">{{ r.title }}</a></div>
      }
    } @else {
      <p>Loading...</p>
    }
  `,
})
export class ProductDetailComponent {
  private route = inject(ActivatedRoute);
  private api = inject(ProductApi);
  store = inject(ProductStore);

  vm$ = this.route.paramMap.pipe(
    map(p => Number(p.get('id'))),
    switchMap(id =>
      this.api.getById(id).pipe(
        switchMap(product =>
          forkJoin({
            product: of(product),
            related: this.api
              .getByCategory(product.category)
              .pipe(map(list => list.filter(x => x.id !== id).slice(0, 4))),
          }),
        ),
      ),
    ),
  );
}
