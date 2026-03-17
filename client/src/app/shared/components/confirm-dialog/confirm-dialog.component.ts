import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
@Component({ selector: 'app-confirm-dialog', standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{data.title}}</h2>
    <mat-dialog-content>
      <p>{{data.message}}</p>
      <mat-form-field *ngIf="data.requireReason" appearance="outline" class="full-width">
        <mat-label>Motivo</mat-label>
        <textarea matInput [(ngModel)]="reason" rows="3" minlength="10"></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(null)">Cancelar</button>
      <button mat-raised-button [color]="data.isDestructive?'warn':'primary'" (click)="dialogRef.close({confirmed:true,reason})"
        [disabled]="data.requireReason && (!reason || reason.length < 10)">{{data.confirmText||'Confirmar'}}</button>
    </mat-dialog-actions>
  `, styles: [`.full-width{width:100%}`]
})
export class ConfirmDialogComponent {
  reason = '';
  constructor(public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {title:string;message:string;confirmText?:string;isDestructive?:boolean;requireReason?:boolean}) {}
}
