import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { Client } from '../../core/models/client.model';
import { PhoneMaskDirective } from '../../shared/directives/phone-mask.directive';

@Component({
  selector: 'app-client-edit-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, PhoneMaskDirective],
  template: `
    <div class="dialog-wrapper">
      <div class="dialog-header">
        <div class="dialog-icon">
          <mat-icon>{{ data.isNew ? 'person_add' : 'edit' }}</mat-icon>
        </div>
        <div>
          <h2>{{ data.isNew ? 'Novo' : 'Editar' }} Cliente</h2>
          <p class="dialog-subtitle">{{ data.isNew ? 'Preencha os dados para cadastrar' : 'Atualize os dados do cliente' }}</p>
        </div>
      </div>

      <div class="dialog-body">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome *</mat-label>
          <input matInput [(ngModel)]="client.name" required placeholder="Nome completo">
          <mat-icon matPrefix>person</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email *</mat-label>
          <input matInput type="email" [(ngModel)]="client.email" required placeholder="email@exemplo.com">
          <mat-icon matPrefix>email</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Telefone *</mat-label>
          <input matInput [(ngModel)]="client.phone" required placeholder="(00) 00000-0000" appPhoneMask>
          <mat-icon matPrefix>phone</mat-icon>
        </mat-form-field>
      </div>

      <div class="dialog-actions">
        <button class="btn-dismiss" (click)="dialogRef.close(null)">Voltar</button>
        <button class="btn-confirm" (click)="dialogRef.close(client)"
          [disabled]="!client.name || !client.email || !client.phone">
          <mat-icon>{{ data.isNew ? 'check_circle' : 'save' }}</mat-icon>
          {{ data.isNew ? 'Cadastrar' : 'Salvar' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-wrapper { padding: 28px 32px; }
    .dialog-header { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 24px; }
    .dialog-icon {
      width: 48px; height: 48px; min-width: 48px; border-radius: 12px;
      background: rgba(255, 56, 92, 0.1);
      display: flex; align-items: center; justify-content: center;
    }
    .dialog-icon mat-icon { font-size: 24px; width: 24px; height: 24px; color: #FF385C; }
    h2 { font-size: 20px; font-weight: 700; color: var(--text-primary); margin: 0 0 2px; }
    .dialog-subtitle { font-size: 13px; color: var(--text-secondary); margin: 0; }
    .dialog-body { padding-top: 6px; }
    .full-width { width: 100%; margin-bottom: 4px; }
    .dialog-actions {
      display: flex; justify-content: flex-end; gap: 12px;
      padding-top: 20px; margin-top: 8px;
      border-top: 1px solid var(--border-color, #eee);
    }
    .btn-dismiss, .btn-confirm {
      border: none; border-radius: 10px; padding: 11px 24px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      font-family: inherit; display: flex; align-items: center; gap: 6px;
      transition: all 0.2s;
    }
    .btn-dismiss { background: var(--bg-secondary, #f5f5f5); color: var(--text-secondary, #666); }
    .btn-dismiss:hover { background: var(--border-color, #e0e0e0); }
    .btn-confirm { background: #FF385C; color: #fff; }
    .btn-confirm:hover { background: #e0304f; }
    .btn-confirm:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-confirm mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `]
})
export class ClientEditDialogComponent {
  client: Client;

  constructor(
    public dialogRef: MatDialogRef<ClientEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { client: Client; isNew?: boolean }
  ) {
    this.client = { ...data.client };
  }
}
