import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [ngClass]="colorClass">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.3px;
      white-space: nowrap;
    }
    .teal { background: rgba(0, 166, 153, 0.1); color: #00A699; }
    .coral { background: rgba(255, 56, 92, 0.1); color: #FF385C; }
    .blue { background: rgba(66, 139, 255, 0.1); color: #428BFF; }
    .amber { background: rgba(255, 180, 0, 0.1); color: #E6A200; }
    .purple { background: rgba(155, 89, 182, 0.1); color: #9B59B6; }
    .gray { background: rgba(113, 113, 113, 0.1); color: #717171; }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  get label(): string {
    const m: Record<string, string> = {
      Scheduled: 'Agendado',
      Confirmed: 'Confirmado',
      InProgress: 'Em Andamento',
      Completed: 'Concluido',
      Cancelled: 'Cancelado'
    };
    return m[this.status] || this.status;
  }

  get colorClass(): string {
    const m: Record<string, string> = {
      Scheduled: 'blue',
      Confirmed: 'teal',
      InProgress: 'amber',
      Completed: 'purple',
      Cancelled: 'coral'
    };
    return m[this.status] || 'gray';
  }
}
