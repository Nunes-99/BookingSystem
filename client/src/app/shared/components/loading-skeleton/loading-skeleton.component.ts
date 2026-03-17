import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({ selector: 'app-loading-skeleton', standalone: true, imports: [CommonModule],
  template: `<div class="sk" [ngClass]="type"><div class="sk-item" *ngFor="let i of items"><div class="sk-line" *ngFor="let w of ['100%','75%','50%']" [style.width]="w"></div></div></div>`,
  styles: [`.sk{display:flex;flex-direction:column;gap:16px}.sk.card{flex-direction:row;flex-wrap:wrap}.sk-item{background:#fff;border-radius:12px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.08);flex:1;min-width:200px}.sk-line{height:14px;background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:200%;animation:sh 1.5s infinite;border-radius:4px;margin-bottom:10px}@keyframes sh{0%{background-position:200% 0}100%{background-position:-200% 0}}`]
})
export class LoadingSkeletonComponent { @Input() rows=3; @Input() type:'card'|'table'|'chart'='table'; get items():number[]{return Array(this.rows).fill(0);} }
