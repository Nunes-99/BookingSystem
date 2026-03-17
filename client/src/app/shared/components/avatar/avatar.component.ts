import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({ selector: 'app-avatar', standalone: true, imports: [CommonModule],
  template: `<div class="avatar" [style.width.px]="size" [style.height.px]="size" [style.fontSize.px]="size*0.4" [style.backgroundColor]="color">{{initials}}</div>`,
  styles: [`.avatar{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:600;text-transform:uppercase}`]
})
export class AvatarComponent {
  @Input() name = ''; @Input() color = '#14532D'; @Input() size = 40;
  get initials(): string { return this.name.split(' ').map(n => n[0]).join('').slice(0,2); }
}
