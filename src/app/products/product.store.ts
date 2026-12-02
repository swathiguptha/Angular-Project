import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, Subject, switchMap, tap } from 'rxjs';
import { ProductApi } from './product.api';
import { CartItem, Product } from './product.model';

interface State {
  products: Product[];
  loading: boolean;
  error: string | null;
  cart: CartItem[];
}

@Injectable({ providedIn: 'root' })
export class ProductStore {
  private api = inject(ProductApi);
  private state = signal<State>({ products: [], loading: false, error: null, cart: [] });
  private search$ = new Subject<string>();

  readonly products = computed(() => this.state().products);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly cart = computed(() => this.state().cart);
  readonly cartCount = computed(() => this.state().cart.reduce((n, i) => n + i.qty, 0));
  readonly cartTotal = computed(() =>
    this.state().cart.reduce((sum, i) => sum + i.product.price * i.qty, 0),
  );

  constructor() {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.patch({ loading: true, error: null })),
        switchMap(q =>
          this.api.search(q).pipe(
            catchError(() => {
              this.patch({ error: 'Failed to load products' });
              return of([] as Product[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(products => this.patch({ products, loading: false }));

    this.search$.next(''); // initial load
  }

  search(q: string) {
    this.search$.next(q);
  }

  addToCart(product: Product) {
    this.state.update(s => {
      const found = s.cart.find(i => i.product.id === product.id);
      const cart = found
        ? s.cart.map(i => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...s.cart, { product, qty: 1 }];
      return { ...s, cart };
    });
  }

  removeFromCart(id: number) {
    this.state.update(s => ({ ...s, cart: s.cart.filter(i => i.product.id !== id) }));
  }

  private patch(p: Partial<State>) {
    this.state.update(s => ({ ...s, ...p }));
  }
}
