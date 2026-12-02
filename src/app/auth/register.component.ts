import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from './auth.service';
import { passwordMatch, uniqueEmail } from './validators';

@Component({
  selector: 'app-register',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Create account</h2>
    <form [formGroup]="form" (ngSubmit)="submit()" style="display:grid;gap:10px;max-width:320px">
      <div>
        <input formControlName="name" placeholder="Full name" />
        @if (c.name.touched && c.name.invalid) {
          <small style="color:red">Name is required (min 2 characters)</small>
        }
      </div>

      <div>
        <input formControlName="email" placeholder="Email" />
        @if (c.email.pending) { <small>Checking email...</small> }
        @if (c.email.touched && c.email.errors; as e) {
          @if (e['required']) { <small style="color:red">Email is required</small> }
          @else if (e['email']) { <small style="color:red">Enter a valid email</small> }
          @else if (e['emailTaken']) { <small style="color:red">Email already registered</small> }
        }
      </div>

      <div>
        <input type="password" formControlName="password" placeholder="Password (min 6)" />
        @if (c.password.touched && c.password.invalid) {
          <small style="color:red">Password must be at least 6 characters</small>
        }
      </div>

      <div>
        <input type="password" formControlName="confirm" placeholder="Confirm password" />
        @if (c.confirm.touched && form.hasError('passwordMismatch')) {
          <small style="color:red">Passwords do not match</small>
        }
      </div>

      @if (error()) { <p style="color:red">{{ error() }}</p> }

      <button type="submit" [disabled]="loading() || form.pending">
        {{ loading() ? 'Creating...' : 'Register' }}
      </button>
    </form>
    <p>Already have an account? <a routerLink="/login">Login</a></p>
  `,
})
export class RegisterComponent {
  private fb = inject(NonNullableFormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: this.fb.control('', {
        validators: [Validators.required, Validators.email],
        asyncValidators: [uniqueEmail(this.auth)],
      }),
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    },
    { validators: passwordMatch },
  );

  get c() {
    return this.form.controls;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    const { name, email, password } = this.form.getRawValue();
    this.auth
      .register({ name: name.trim(), email: email.trim().toLowerCase(), password })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/login'], { queryParams: { registered: 'true' } }),
        error: err => this.error.set(err?.message ?? 'Registration failed'),
      });
  }
}
