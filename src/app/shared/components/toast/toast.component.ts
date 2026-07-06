import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-stack" aria-live="polite">
      <div
        *ngFor="let t of toasts()"
        class="toast"
        [class.toast--success]="t.kind === 'success'"
        [class.toast--error]="t.kind === 'error'"
        [class.toast--info]="t.kind === 'info'"
        (click)="toastService.dismiss(t.id)"
      >
        {{ t.message }}
      </div>
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        top: 1rem;
        right: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        z-index: 1100;
        max-width: min(360px, 90vw);
      }
      .toast {
        padding: 0.85rem 1rem;
        border-radius: 4px;
        color: #fff;
        font-size: 0.9rem;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
        cursor: pointer;
      }
      .toast--success {
        background: #16a34a;
      }
      .toast--error {
        background: #dc2626;
      }
      .toast--info {
        background: #2563eb;
      }
    `,
  ],
})
export class ToastComponent {
  readonly toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;
}
