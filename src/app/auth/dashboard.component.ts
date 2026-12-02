import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h2>Welcome, {{ auth.user()?.name }}!</h2>
    <p>You are logged in as <b>{{ auth.user()?.email }}</b></p>
    <a routerLink="/products">Go to Product Explorer →</a>
  `,
})
export class DashboardComponent {
  auth = inject(AuthService);
}
