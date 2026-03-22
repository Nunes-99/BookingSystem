import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="ph">
      <div class="ph-info">
        <h1>{{ title }}</h1>
        <p *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <div class="ph-actions">
        <ng-content></ng-content>
        <a *ngIf="actionLabel && actionRoute" [routerLink]="actionRoute" class="bk-btn bk-btn-primary">
          <mat-icon>add</mat-icon> {{ actionLabel }}
        </a>
        <button *ngIf="actionLabel && !actionRoute" class="bk-btn bk-btn-primary" (click)="actionClick.emit()">
          <mat-icon>add</mat-icon> {{ actionLabel }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .ph {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      color: var(--text-primary);
    }
    p {
      margin: 4px 0 0;
      color: var(--text-secondary);
      font-size: 14px;
    }
    .ph-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  `]
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() actionLabel?: string;
  @Input() actionRoute?: string;
  @Output() actionClick = new EventEmitter<void>();
}
