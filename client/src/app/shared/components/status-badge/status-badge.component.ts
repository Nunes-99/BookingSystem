import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({ selector: 'app-status-badge', standalone: true, imports: [CommonModule],
  template: `<span class="badge" [ngClass]="colorClass">{{ label }}</span>`,
  styles: [`.badge{display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:500}
    .green{background:#dcfce7;color:#166534} .red{background:#fee2e2;color:#991b1b} .blue{background:#dbeafe;color:#1e40af}
    .orange{background:#ffedd5;color:#9a3412} .gray{background:#f3f4f6;color:#374151} .purple{background:#f3e8ff;color:#6b21a8}`]
})
export class StatusBadgeComponent {
  @Input() status = '';
  get label(): string {
    const m: Record<string,string> = { Scheduled:'Agendado', Confirmed:'Confirmado', InProgress:'Em Andamento', Completed:'Concluído', Cancelled:'Cancelado' };
    return m[this.status] || this.status;
  }
  get colorClass(): string {
    const m: Record<string,string> = { Scheduled:'blue', Confirmed:'green', InProgress:'orange', Completed:'purple', Cancelled:'red' };
    return m[this.status] || 'gray';
  }
}
