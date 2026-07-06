import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ToastComponent } from '@shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ToastComponent],
  template: `
    <header class="app-header">
      <a routerLink="/products" class="app-header__brand">Banco</a>
    </header>
    <main class="app-main">
      <router-outlet></router-outlet>
    </main>
    <app-toast></app-toast>
  `,
  styles: [
    `
      .app-header {
        background: var(--brand);
        padding: 1rem 1.5rem;
      }
      .app-header__brand {
        font-weight: 800;
        font-size: 1.1rem;
        color: var(--ink);
        text-decoration: none;
        letter-spacing: 0.5px;
      }
      .app-main {
        min-height: calc(100vh - 56px);
        background: #f9fafb;
      }
    `,
  ],
})
export class AppComponent {}
