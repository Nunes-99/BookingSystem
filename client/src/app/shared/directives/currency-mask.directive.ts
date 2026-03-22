import { Directive, ElementRef, HostListener, forwardRef, OnInit } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Directive({
  selector: '[appCurrencyMask]',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CurrencyMaskDirective),
    multi: true
  }]
})
export class CurrencyMaskDirective implements ControlValueAccessor, OnInit {
  private onChange = (_: number) => {};
  private onTouched = () => {};

  constructor(private el: ElementRef<HTMLInputElement>) {}

  ngOnInit(): void {
    this.el.nativeElement.inputMode = 'numeric';
  }

  writeValue(value: number): void {
    this.el.nativeElement.value = this.format(value ?? 0);
  }

  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouched = fn; }

  @HostListener('input')
  onInput(): void {
    const raw = this.el.nativeElement.value.replace(/\D/g, '');
    const cents = parseInt(raw || '0', 10);
    const value = cents / 100;
    this.el.nativeElement.value = this.format(value);
    this.onChange(value);
  }

  @HostListener('blur')
  onBlur(): void { this.onTouched(); }

  private format(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
