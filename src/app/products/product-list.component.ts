import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductStore } from './product.store';

@Component({
  selector: 'app-product-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  template: `
    <input [formControl]="searchCtrl" placeholder="Search products (try: phone)" style="width:300px;padding:6px" />

    <h3>Cart: {{ store.cartCount() }} item(s) | Total: {{ store.cartTotal() | currency }}</h3>
    @for (c of store.cart(); track c.product.id) {
      <div>
        {{ c.product.title }} x {{ c.qty }}
        <button (click)="store.removeFromCart(c.product.id)">Remove</button>
      </div>
    }
    <hr />

    @if (store.loading()) { <p>Loading...</p> }
    @if (store.error(); as err) { <p style="color:red">{{ err }}</p> }

    @for (p of store.products(); track p.id) {
      <div style="margin:6px 0">
        <a [routerLink]="['/products', p.id]">{{ p.title }}</a>
        - {{ p.price | currency }}
        <button (click)="store.addToCart(p)">Add to cart</button>
      </div>
    } @empty {
      @if (!store.loading()) { <p>No products found</p> }
    }
  `,
})
export class ProductListComponent {
  store = inject(ProductStore);
  searchCtrl = new FormControl('', { nonNullable: true });

  constructor() {
    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(q => this.store.search(q));
  }
}
