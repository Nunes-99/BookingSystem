import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ServiceService } from '../../core/services/service.service';
import { ServiceItem } from '../../core/models/service.model';
import { CurrencyMaskDirective } from '../../shared/directives/currency-mask.directive';

@Component({
  selector: 'app-servicos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule, MatButtonModule, MatDialogModule, MatSnackBarModule
  ],
  template: `
    <div class="page fade-in">
      <div class="page-top">
        <div>
          <h1>Servicos</h1>
          <p>Gerencie os servicos oferecidos pelo seu negocio</p>
        </div>
        <button class="bk-btn bk-btn-primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Novo Servico
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-grid" *ngIf="loading">
        <div class="skeleton-card" *ngFor="let i of [1,2,3,4]">
          <div class="sk-line" style="width:50%; height:18px;"></div>
          <div class="sk-line" style="width:70%; height:14px; margin-top:12px;"></div>
          <div class="sk-line" style="width:40%; height:24px; margin-top:16px;"></div>
        </div>
      </div>

      <!-- Empty -->
      <div class="empty-state" *ngIf="!loading && services.length === 0">
        <div class="empty-icon"><mat-icon>design_services</mat-icon></div>
        <h3>Nenhum servico cadastrado</h3>
        <p>Adicione servicos para comecar a agendar.</p>
      </div>

      <!-- Grid -->
      <div class="services-grid" *ngIf="!loading && services.length > 0">
        <div class="service-card bk-card bk-card-lift" *ngFor="let s of services"
          [class.inactive]="!s.isActive">
          <div class="service-icon-wrapper">
            <mat-icon>design_services</mat-icon>
          </div>
          <div class="service-info">
            <strong>{{ s.name }}</strong>
            <div class="service-meta">
              <span class="meta-item">
                <mat-icon>schedule</mat-icon>
                {{ s.durationMinutes }} min
              </span>
              <span class="meta-dot">&middot;</span>
              <span class="meta-active" [class.on]="s.isActive">
                {{ s.isActive ? 'Ativo' : 'Inativo' }}
              </span>
            </div>
          </div>
          <div class="service-price">
            <span class="currency">R$</span>
            <span class="amount">{{ s.price.toFixed(2) }}</span>
          </div>
          <div class="service-actions">
            <button class="bk-btn bk-btn-ghost bk-btn-sm" (click)="openDialog(s)">
              <mat-icon>edit</mat-icon>
            </button>
            <button class="bk-btn bk-btn-ghost bk-btn-sm" style="color: var(--danger);" (click)="deleteService(s)">
              <mat-icon>delete</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .page-top h1 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin: 0; }
    .page-top p { font-size: 14px; color: var(--text-secondary); margin: 4px 0 0; }

    .loading-grid, .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }
    .skeleton-card {
      background: var(--card-bg); border-radius: 16px;
      padding: 24px; box-shadow: var(--card-shadow);
    }
    .sk-line {
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%; animation: shimmer 1.5s infinite; border-radius: 6px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      padding: 64px 24px; text-align: center;
    }
    .empty-icon {
      width: 80px; height: 80px; border-radius: 50%;
      background: var(--bg-secondary);
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 16px;
    }
    .empty-icon mat-icon { font-size: 40px; width: 40px; height: 40px; color: var(--text-tertiary); }
    .empty-state h3 { font-size: 18px; font-weight: 600; color: var(--text-primary); margin: 0 0 8px; }
    .empty-state p { font-size: 14px; color: var(--text-secondary); margin: 0; }

    .service-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
    }
    .service-card.inactive { opacity: 0.6; }
    .service-icon-wrapper {
      width: 48px; height: 48px; border-radius: 12px;
      background: rgba(255, 56, 92, 0.08);
      display: flex; align-items: center; justify-content: center;
      color: var(--primary);
      flex-shrink: 0;
    }
    .service-info { flex: 1; min-width: 0; }
    .service-info strong {
      font-size: 15px; color: var(--text-primary); display: block;
    }
    .service-meta {
      display: flex; align-items: center; gap: 6px; margin-top: 4px;
    }
    .meta-item {
      display: flex; align-items: center; gap: 4px;
      font-size: 13px; color: var(--text-secondary);
    }
    .meta-item mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .meta-dot { color: var(--text-tertiary); }
    .meta-active { font-size: 12px; font-weight: 500; color: var(--danger); }
    .meta-active.on { color: var(--success); }

    .service-price {
      text-align: right;
      white-space: nowrap;
    }
    .currency {
      font-size: 13px; color: var(--text-secondary); margin-right: 2px;
    }
    .amount {
      font-size: 20px; font-weight: 700; color: var(--primary);
    }

    .service-actions {
      display: flex; gap: 4px;
    }

    @media (max-width: 768px) {
      .services-grid { grid-template-columns: 1fr; }
      .service-card { flex-wrap: wrap; }
    }
  `]
})
export class ServicosComponent implements OnInit, OnDestroy {
  services: ServiceItem[] = [];
  loading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private serviceService: ServiceService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadServices();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadServices(): void {
    this.loading = true;
    this.serviceService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: s => { this.services = s; this.loading = false; },
      error: () => {
        this.loading = false;
        this.snackBar.open('Erro ao carregar servicos', 'OK', { duration: 3000 });
      }
    });
  }

  openDialog(service?: ServiceItem): void {
    const ref = this.dialog.open(ServiceEditDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: { service: service ? { ...service } : null }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((result: any) => {
      if (result) {
        const onSuccess = () => {
          this.snackBar.open(result.id ? 'Servico atualizado' : 'Servico criado', 'OK', { duration: 2000 });
          this.loadServices();
        };
        const onError = (e: any) => {
          this.snackBar.open(e.error?.error || 'Erro ao salvar servico', 'OK', { duration: 3000 });
        };
        if (result.id) {
          this.serviceService.update(result.id, result).pipe(takeUntil(this.destroy$)).subscribe({ next: onSuccess, error: onError });
        } else {
          this.serviceService.create(result).pipe(takeUntil(this.destroy$)).subscribe({ next: onSuccess, error: onError });
        }
      }
    });
  }

  deleteService(service: ServiceItem): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: {
        title: 'Excluir Servico',
        message: `Deseja realmente excluir o servico "${service.name}"?`,
        confirmText: 'Excluir',
        isDestructive: true
      }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((r: any) => {
      if (r?.confirmed) {
        this.serviceService.delete(service.id).pipe(takeUntil(this.destroy$)).subscribe({
          next: () => {
            this.snackBar.open('Servico excluido', 'OK', { duration: 2000 });
            this.loadServices();
          },
          error: (e: any) => {
            this.snackBar.open(e.error?.error || 'Erro ao excluir servico', 'OK', { duration: 3000 });
          }
        });
      }
    });
  }
}

// ---- Service Edit Dialog ----
@Component({
  selector: 'app-service-edit-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, CurrencyMaskDirective],
  template: `
    <div class="dialog-wrapper">
      <div class="dialog-header">
        <div class="dialog-icon">
          <mat-icon>{{ isEdit ? 'edit' : 'add_circle' }}</mat-icon>
        </div>
        <div>
          <h2>{{ isEdit ? 'Editar' : 'Novo' }} Servico</h2>
          <p class="dialog-subtitle">{{ isEdit ? 'Atualize os dados do servico' : 'Preencha os dados para cadastrar' }}</p>
        </div>
      </div>

      <div class="dialog-body">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do Servico *</mat-label>
          <input matInput [(ngModel)]="service.name" required placeholder="Ex: Consulta Geral">
          <mat-icon matPrefix>design_services</mat-icon>
        </mat-form-field>
        <div class="row-2">
          <mat-form-field appearance="outline">
            <mat-label>Duracao (min) *</mat-label>
            <input matInput type="number" [(ngModel)]="service.durationMinutes" required min="5" step="5" class="no-spinners">
            <mat-icon matPrefix>schedule</mat-icon>
            <span matSuffix class="suffix-text">min</span>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Preco *</mat-label>
            <input matInput [(ngModel)]="service.price" required appCurrencyMask>
            <span matPrefix class="prefix-text">&nbsp;R$&nbsp;</span>
          </mat-form-field>
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn-dismiss" (click)="dialogRef.close(null)">Voltar</button>
        <button class="btn-confirm" (click)="dialogRef.close(service)"
          [disabled]="!service.name || !service.durationMinutes || service.price == null">
          <mat-icon>{{ isEdit ? 'save' : 'check_circle' }}</mat-icon>
          {{ isEdit ? 'Salvar' : 'Cadastrar' }}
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
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .no-spinners { -moz-appearance: textfield; }
    .no-spinners::-webkit-outer-spin-button,
    .no-spinners::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    .prefix-text { font-size: 14px; font-weight: 600; color: var(--text-secondary); }
    .suffix-text { font-size: 13px; color: var(--text-tertiary); }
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
export class ServiceEditDialogComponent {
  service: any;
  isEdit = false;

  constructor(
    public dialogRef: MatDialogRef<ServiceEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { service: ServiceItem | null }
  ) {
    if (data.service) {
      this.service = { ...data.service };
      this.isEdit = true;
    } else {
      this.service = { name: '', durationMinutes: 30, price: 0, isActive: true };
    }
  }
}
