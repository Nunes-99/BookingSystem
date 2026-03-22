import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <div class="dialog-wrapper">
      <div class="dialog-header">
        <div class="dialog-icon" [class.destructive]="data.isDestructive">
          <mat-icon>{{ data.isDestructive ? 'warning_amber' : 'help_outline' }}</mat-icon>
        </div>
        <div class="dialog-header-text">
          <h2>{{ data.title }}</h2>
          <p>{{ data.message }}</p>
        </div>
      </div>

      <div class="dialog-body" *ngIf="data.requireReason">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Motivo</mat-label>
          <textarea matInput [(ngModel)]="reason" rows="3" minlength="10" placeholder="Descreva o motivo (minimo 10 caracteres)..."></textarea>
          <mat-hint *ngIf="reason.length > 0 && reason.length < 10">{{ 10 - reason.length }} caracteres restantes</mat-hint>
        </mat-form-field>
      </div>

      <div class="dialog-actions">
        <button class="btn-dismiss" (click)="dialogRef.close(null)">
          Voltar
        </button>
        <button class="btn-confirm" [class.destructive]="data.isDestructive"
          (click)="dialogRef.close({ confirmed: true, reason })"
          [disabled]="data.requireReason && (!reason || reason.length < 10)">
          <mat-icon>{{ data.isDestructive ? 'cancel' : 'check_circle' }}</mat-icon>
          {{ data.confirmText || 'Confirmar' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .dialog-wrapper {
      padding: 28px 32px;
    }
    .dialog-header {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 24px;
    }
    .dialog-icon {
      width: 48px;
      height: 48px;
      min-width: 48px;
      border-radius: 12px;
      background: rgba(66, 139, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .dialog-icon mat-icon {
      font-size: 26px;
      width: 26px;
      height: 26px;
      color: #428BFF;
    }
    .dialog-icon.destructive {
      background: rgba(255, 56, 92, 0.1);
    }
    .dialog-icon.destructive mat-icon {
      color: #FF385C;
    }
    .dialog-header-text {
      flex: 1;
    }
    h2 {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 4px;
    }
    p {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 0;
      line-height: 1.5;
    }
    .dialog-body {
      margin-bottom: 12px;
    }
    .full-width { width: 100%; }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 20px;
      margin-top: 4px;
      border-top: 1px solid var(--border-color, #eee);
    }
    .btn-dismiss, .btn-confirm {
      border: none;
      border-radius: 10px;
      padding: 11px 24px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }
    .btn-dismiss {
      background: var(--bg-secondary, #f5f5f5);
      color: var(--text-secondary, #666);
    }
    .btn-dismiss:hover {
      background: var(--border-color, #e0e0e0);
    }
    .btn-confirm {
      background: #428BFF;
      color: #fff;
    }
    .btn-confirm:hover {
      background: #3070e0;
    }
    .btn-confirm.destructive {
      background: #FF385C;
    }
    .btn-confirm.destructive:hover {
      background: #e0304f;
    }
    .btn-confirm:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .btn-confirm mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `]
})
export class ConfirmDialogComponent {
  reason = '';

  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      title: string;
      message: string;
      confirmText?: string;
      isDestructive?: boolean;
      requireReason?: boolean;
    }
  ) {}
}
