import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { AuthService } from './auth.service';

// group-level validator: compares two fields
export const passwordMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
};

// async validator: debounced uniqueness check against the API
export function uniqueEmail(auth: AuthService): AsyncValidatorFn {
  return (control: AbstractControl) => {
    const value = (control.value ?? '').trim().toLowerCase();
    if (!value || control.hasError('email')) return of(null);

    // Angular unsubscribes the previous validator run when the value changes,
    // so timer() acts as a debounce and switchMap cancels the stale request.
    return timer(400).pipe(
      switchMap(() => auth.emailExists(value)),
      map(exists => (exists ? { emailTaken: true } : null)),
      catchError(() => of(null)), // if the API is down, don't block typing
    );
  };
}
