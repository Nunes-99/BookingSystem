import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sk" [ngClass]="type">
      <div class="sk-item" *ngFor="let i of items">
        <div class="sk-line" *ngFor="let w of ['100%','75%','50%']" [style.width]="w"></div>
      </div>
    </div>
  `,
  styles: [`
    .sk {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .sk.card {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
    }
    .sk-item {
      background: var(--card-bg);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--card-shadow);
    }
    .sk-line {
      height: 14px;
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
      margin-bottom: 12px;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `]
})
export class LoadingSkeletonComponent {
  @Input() rows = 3;
  @Input() type: 'card' | 'table' | 'chart' = 'table';

  get items(): number[] {
    return Array(this.rows).fill(0);
  }
}
