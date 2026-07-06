import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skeleton" aria-hidden="true">
      <div class="skeleton__row" *ngFor="let row of rowsArray"></div>
    </div>
  `,
  styles: [
    `
      .skeleton__row {
        height: 44px;
        margin-bottom: 8px;
        border-radius: 4px;
        background: linear-gradient(90deg, #eee 25%, #f5f5f5 37%, #eee 63%);
        background-size: 400% 100%;
        animation: shimmer 1.4s ease infinite;
      }
      @keyframes shimmer {
        0% {
          background-position: 100% 50%;
        }
        100% {
          background-position: 0 50%;
        }
      }
    `,
  ],
})
export class SkeletonComponent {
  @Input() rows = 5;
  get rowsArray(): number[] {
    return Array.from({ length: this.rows });
  }
}
