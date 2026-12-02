import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, retry, throwError, timer } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  console.log('[auth interceptor]', req.method, req.url, token ? '(token added)' : '(no token)');
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router); // inject at the top, not inside operators

  const source$ = next(req);
  // retry only GET (idempotent) with backoff: 500ms, then 1000ms
  const request$ =
    req.method === 'GET'
      ? source$.pipe(retry({ count: 2, delay: (_err, attempt) => timer(attempt * 500) }))
      : source$;

  return request$.pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401) router.navigate(['/login']);
      return throwError(() => e);
    }),
  );
};
