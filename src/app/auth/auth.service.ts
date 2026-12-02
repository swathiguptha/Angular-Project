import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, switchMap, tap, throwError } from 'rxjs';
import { SafeUser, User } from './user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private api = 'http://localhost:3000/users';

  private _user = signal<SafeUser | null>(this.readStoredUser());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  emailExists(email: string) {
    return this.http
      .get<User[]>(this.api, { params: { email } })
      .pipe(map(users => users.length > 0));
  }

  register(data: Omit<User, 'id'>) {
    // re-check on submit: the async validator alone isn't enough (race conditions)
    return this.emailExists(data.email).pipe(
      switchMap(exists =>
        exists
          ? throwError(() => new Error('Email is already registered'))
          : this.http.post<User>(this.api, data),
      ),
    );
  }

  login(email: string, password: string) {
    return this.http.get<User[]>(this.api, { params: { email, password } }).pipe(
      map(users => {
        const found = users[0];
        if (!found) throw new Error('Invalid email or password');
        return found;
      }),
      tap(found => {
        const safe: SafeUser = { id: found.id, name: found.name, email: found.email };
        // demo token only; a real backend returns a signed JWT
        localStorage.setItem('token', btoa(`${found.id}:${Date.now()}`));
        localStorage.setItem('user', JSON.stringify(safe));
        this._user.set(safe);
      }),
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private readStoredUser(): SafeUser | null {
    try {
      const raw = localStorage.getItem('user');
      return raw ? (JSON.parse(raw) as SafeUser) : null;
    } catch {
      return null;
    }
  }
}
