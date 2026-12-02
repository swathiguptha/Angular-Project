import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Login</h2>
    @if (justRegistered) {
      <p style="color:green">Account created. Please log in.</p>
    }
    <form [formGroup]="form" (ngSubmit)="submit()" style="display:grid;gap:10px;max-width:320px">
      <input formControlName="email" placeholder="Email" />
      <input type="password" formControlName="password" placeholder="Password" />

      @if (error()) { <p style="color:red">{{ error() }}</p> }

      <button type="submit" [disabled]="loading()">{{ loading() ? 'Signing in...' : 'Login' }}</button>
    </form>
    <p>New here? <a routerLink="/register">Create an account</a></p>
  `,
})
export class LoginComponent {
  private fb = inject(NonNullableFormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  justRegistered = this.route.snapshot.queryParamMap.get('registered') === 'true';
  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Enter a valid email and password');
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.getRawValue();
    this.auth
      .login(email.trim().toLowerCase(), password)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
          this.router.navigateByUrl(returnUrl);
        },
        error: err => this.error.set(err?.message ?? 'Login failed'),
      });
  }
}
