import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
@Component({ selector: 'app-empty-state', standalone: true, imports: [CommonModule, MatIconModule],
  template: `<div class="e"><mat-icon>{{icon}}</mat-icon><h3>{{title}}</h3><p *ngIf="subtitle">{{subtitle}}</p></div>`,
  styles: [`.e{display:flex;flex-direction:column;align-items:center;padding:48px;text-align:center}mat-icon{font-size:64px;width:64px;height:64px;color:#ccc;margin-bottom:16px}h3{margin:0 0 8px;color:#333}p{margin:0;color:#666}`]
})
export class EmptyStateComponent { @Input() icon='inbox'; @Input() title=''; @Input() subtitle?:string; }
