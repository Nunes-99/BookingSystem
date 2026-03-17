import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
@Component({ selector: 'app-page-header', standalone: true, imports: [CommonModule, MatButtonModule],
  template: `<div class="ph"><div class="ph-info"><h1>{{title}}</h1><p *ngIf="subtitle">{{subtitle}}</p></div><div class="ph-actions"><ng-content></ng-content><button mat-raised-button color="primary" *ngIf="actionLabel" (click)="actionClick.emit()">{{actionLabel}}</button></div></div>`,
  styles: [`.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:16px}h1{margin:0;font-size:28px;font-weight:600;color:#14532D}p{margin:4px 0 0;color:#666}.ph-actions{display:flex;align-items:center;gap:12px}`]
})
export class PageHeaderComponent { @Input() title=''; @Input() subtitle?:string; @Input() actionLabel?:string; @Output() actionClick=new EventEmitter<void>(); }
