import { Directive, ElementRef, HostListener, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Directive({
  selector: '[appPhoneMask]',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => PhoneMaskDirective),
    multi: true
  }]
})
export class PhoneMaskDirective implements ControlValueAccessor {
  private onChange = (_: string) => {};
  private onTouched = () => {};

  constructor(private el: ElementRef<HTMLInputElement>) {}

  writeValue(value: string): void {
    this.el.nativeElement.value = this.applyMask(value || '');
  }

  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouched = fn; }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = this.el.nativeElement;
    const digits = input.value.replace(/\D/g, '').substring(0, 11);
    const masked = this.applyMask(digits);
    input.value = masked;
    this.onChange(masked);
  }

  @HostListener('blur')
  onBlur(): void { this.onTouched(); }

  private applyMask(value: string): string {
    const d = value.replace(/\D/g, '').substring(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 7) return `(${d.substring(0, 2)}) ${d.substring(2)}`;
    return `(${d.substring(0, 2)}) ${d.substring(2, 7)}-${d.substring(7)}`;
  }
}
