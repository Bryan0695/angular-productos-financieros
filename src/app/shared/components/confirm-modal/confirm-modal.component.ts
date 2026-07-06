import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overlay" (click)="onCancel()">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-message"
        (click)="$event.stopPropagation()"
      >
        <p id="confirm-modal-message" class="modal__message">{{ message }}</p>
        <div class="modal__actions">
          <button type="button" class="btn btn--ghost" (click)="onCancel()">
            {{ cancelText }}
          </button>
          <button type="button" class="btn btn--primary" (click)="onConfirm()">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }
      .modal {
        background: var(--surface);
        border-radius: 6px;
        padding: 2rem 1.5rem 1.25rem;
        width: min(420px, 90vw);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
      }
      .modal__message {
        margin: 0 0 1.75rem;
        text-align: center;
        font-size: 1rem;
        color: var(--ink);
      }
      .modal__actions {
        display: flex;
        gap: 0.75rem;
      }
      .modal__actions .btn {
        flex: 1;
      }
    `,
  ],
})
export class ConfirmModalComponent {
  @Input() message = '¿Estás seguro?';
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.onCancel();
  }

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
