import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Subject, takeUntil } from 'rxjs';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ProfessionalService } from '../../core/services/professional.service';
import { Professional, Schedule } from '../../core/models/professional.model';
import { PhoneMaskDirective } from '../../shared/directives/phone-mask.directive';

@Component({
  selector: 'app-profissionais',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule, MatButtonModule, MatDialogModule,
    MatSnackBarModule, AvatarComponent
  ],
  template: `
    <div class="page fade-in">
      <div class="page-top">
        <div>
          <h1>Profissionais</h1>
          <p>Gerencie os profissionais do seu negocio</p>
        </div>
        <button class="bk-btn bk-btn-primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> Novo Profissional
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-grid" *ngIf="loading">
        <div class="skeleton-card" *ngFor="let i of [1,2,3]">
          <div class="sk-circle"></div>
          <div class="sk-line" style="width:60%; height:18px; margin-top:12px;"></div>
          <div class="sk-line" style="width:80%; height:14px; margin-top:8px;"></div>
        </div>
      </div>

      <!-- Empty -->
      <div class="empty-state" *ngIf="!loading && professionals.length === 0">
        <div class="empty-icon"><mat-icon>badge</mat-icon></div>
        <h3>Nenhum profissional cadastrado</h3>
        <p>Adicione profissionais para comecar a usar o sistema.</p>
      </div>

      <!-- Grid -->
      <div class="prof-grid" *ngIf="!loading && professionals.length > 0">
        <div class="prof-card bk-card bk-card-lift" *ngFor="let p of professionals"
          [class.inactive]="!p.isActive">
          <div class="prof-header" [style.background]="p.color + '15'">
            <app-avatar [name]="p.name" [color]="p.color" [size]="64"></app-avatar>
            <div class="active-badge" [class.on]="p.isActive">
              {{ p.isActive ? 'Ativo' : 'Inativo' }}
            </div>
          </div>
          <div class="prof-body">
            <strong>{{ p.name }}</strong>
            <span class="prof-email">{{ p.email }}</span>
            <span class="prof-phone" *ngIf="p.phone">{{ p.phone }}</span>

            <div class="schedule-preview" *ngIf="p.schedules && p.schedules.length > 0">
              <span class="schedule-tag" *ngFor="let s of getWorkingDays(p.schedules)">
                {{ s }}
              </span>
            </div>
          </div>
          <div class="prof-actions">
            <button class="bk-btn bk-btn-ghost bk-btn-sm" (click)="openDialog(p)">
              <mat-icon>edit</mat-icon> Editar
            </button>
            <button class="bk-btn bk-btn-ghost bk-btn-sm" (click)="toggleActive(p)"
              [style.color]="p.isActive ? 'var(--danger)' : 'var(--success)'">
              <mat-icon>{{ p.isActive ? 'block' : 'check_circle' }}</mat-icon>
              {{ p.isActive ? 'Desativar' : 'Ativar' }}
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

    .loading-grid, .prof-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .skeleton-card {
      background: var(--card-bg);
      border-radius: 16px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: var(--card-shadow);
    }
    .sk-circle {
      width: 64px; height: 64px; border-radius: 50%;
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%; animation: shimmer 1.5s infinite;
    }
    .sk-line {
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%; animation: shimmer 1.5s infinite; border-radius: 6px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px 24px;
      text-align: center;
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

    .prof-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .prof-card.inactive { opacity: 0.7; }
    .prof-header {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      position: relative;
    }
    .active-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 12px;
      background: rgba(255, 56, 92, 0.1);
      color: var(--danger);
    }
    .active-badge.on { background: rgba(0, 166, 153, 0.1); color: var(--success); }
    .prof-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .prof-body strong { font-size: 17px; color: var(--text-primary); }
    .prof-email { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }
    .prof-phone { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    .schedule-preview {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 12px;
    }
    .schedule-tag {
      font-size: 11px;
      padding: 3px 8px;
      border-radius: 6px;
      background: var(--bg-secondary);
      color: var(--text-secondary);
      font-weight: 500;
    }
    .prof-actions {
      display: flex;
      gap: 8px;
      padding: 12px 20px 20px;
    }

    @media (max-width: 768px) {
      .prof-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfissionaisComponent implements OnInit, OnDestroy {
  professionals: Professional[] = [];
  loading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private profService: ProfessionalService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProfessionals();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProfessionals(): void {
    this.loading = true;
    this.profService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: p => { this.professionals = p; this.loading = false; },
      error: () => {
        this.loading = false;
        this.snackBar.open('Erro ao carregar profissionais', 'OK', { duration: 3000 });
      }
    });
  }

  getWorkingDays(schedules: Schedule[]): string[] {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
    return schedules.filter(s => s.isWorking).map(s => days[s.dayOfWeek] || '');
  }

  openDialog(prof?: Professional): void {
    const ref = this.dialog.open(ProfessionalEditDialogComponent, {
      width: '500px',
      panelClass: 'bk-dialog',
      data: { professional: prof ? { ...prof, schedules: prof.schedules?.map(s => ({ ...s })) || [] } : null }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((result: any) => {
      if (result) {
        const toTime = (t: string) => { const v = t || '08:00'; return v.length === 5 ? v + ':00' : v; };
        const schedules = (result.schedules || []).map((s: any) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: toTime(s.startTime),
          endTime: toTime(s.endTime),
          isWorking: s.isWorking
        }));
        const saveSchedule = (profId: number) => {
          this.profService.updateSchedule(profId, schedules).pipe(takeUntil(this.destroy$)).subscribe({
            next: () => {
              this.snackBar.open(result.id ? 'Profissional atualizado' : 'Profissional criado', 'OK', { duration: 2000 });
              this.loadProfessionals();
            },
            error: () => {
              this.snackBar.open('Profissional salvo, mas erro ao salvar horarios', 'OK', { duration: 3000 });
              this.loadProfessionals();
            }
          });
        };
        const onError = (e: any) => {
          this.snackBar.open(e.error?.error || 'Erro ao salvar profissional', 'OK', { duration: 3000 });
        };
        if (result.id) {
          this.profService.update(result.id, result).pipe(takeUntil(this.destroy$)).subscribe({ next: () => saveSchedule(result.id), error: onError });
        } else {
          this.profService.create(result).pipe(takeUntil(this.destroy$)).subscribe({ next: (id: number) => saveSchedule(id), error: onError });
        }
      }
    });
  }

  toggleActive(prof: Professional): void {
    const action = prof.isActive ? 'desativar' : 'ativar';
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: {
        title: `${prof.isActive ? 'Desativar' : 'Ativar'} Profissional`,
        message: `Deseja realmente ${action} o profissional "${prof.name}"?`,
        confirmText: prof.isActive ? 'Desativar' : 'Ativar',
        isDestructive: prof.isActive
      }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((r: any) => {
      if (r?.confirmed) {
        this.profService.toggleActive(prof.id).pipe(takeUntil(this.destroy$)).subscribe({
          next: () => {
            this.snackBar.open(`Profissional ${action === 'desativar' ? 'desativado' : 'ativado'}`, 'OK', { duration: 2000 });
            this.loadProfessionals();
          },
          error: (e: any) => {
            this.snackBar.open(e.error?.error || `Erro ao ${action} profissional`, 'OK', { duration: 3000 });
          }
        });
      }
    });
  }
}

// ---- Professional Edit Dialog ----
@Component({
  selector: 'app-professional-edit-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatSlideToggleModule, PhoneMaskDirective],
  template: `
    <div class="dialog-wrapper">
      <div class="dialog-header">
        <div class="dialog-icon">
          <mat-icon>{{ isEdit ? 'edit' : 'person_add' }}</mat-icon>
        </div>
        <div>
          <h2>{{ isEdit ? 'Editar' : 'Novo' }} Profissional</h2>
          <p class="dialog-subtitle">{{ isEdit ? 'Atualize os dados do profissional' : 'Preencha os dados para cadastrar' }}</p>
        </div>
      </div>

      <div class="dialog-body">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome *</mat-label>
          <input matInput [(ngModel)]="prof.name" required placeholder="Nome completo">
          <mat-icon matPrefix>person</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email *</mat-label>
          <input matInput type="email" [(ngModel)]="prof.email" required placeholder="email@exemplo.com">
          <mat-icon matPrefix>email</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Telefone</mat-label>
          <input matInput [(ngModel)]="prof.phone" placeholder="(00) 00000-0000" appPhoneMask>
          <mat-icon matPrefix>phone</mat-icon>
        </mat-form-field>

        <div class="color-row">
          <label>Cor de identificacao</label>
          <input type="color" [(ngModel)]="prof.color" class="color-input">
          <span class="color-preview" [style.background]="prof.color"></span>
        </div>

        <div class="section-divider"></div>

        <h3 class="schedule-title"><mat-icon>schedule</mat-icon> Horarios de Trabalho</h3>
        <div class="schedule-grid">
          <div class="schedule-row" *ngFor="let s of prof.schedules" [class.off]="!s.isWorking">
            <mat-slide-toggle [(ngModel)]="s.isWorking" color="primary">
              <span class="day-name">{{ dayNames[s.dayOfWeek] }}</span>
            </mat-slide-toggle>
            <div class="schedule-times" *ngIf="s.isWorking">
              <input type="time" [(ngModel)]="s.startTime" class="time-input">
              <span class="time-sep">ate</span>
              <input type="time" [(ngModel)]="s.endTime" class="time-input">
            </div>
            <span class="day-off-label" *ngIf="!s.isWorking">Folga</span>
          </div>
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn-dismiss" (click)="dialogRef.close(null)">Voltar</button>
        <button class="btn-confirm" (click)="save()" [disabled]="!prof.name || !prof.email">
          <mat-icon>{{ isEdit ? 'save' : 'check_circle' }}</mat-icon>
          {{ isEdit ? 'Salvar' : 'Cadastrar' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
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
      width: 48px; height: 48px; min-width: 48px;
      border-radius: 12px;
      background: rgba(255, 56, 92, 0.1);
      display: flex; align-items: center; justify-content: center;
    }
    .dialog-icon mat-icon {
      font-size: 24px; width: 24px; height: 24px; color: #FF385C;
    }
    h2 {
      font-size: 20px; font-weight: 700; color: var(--text-primary); margin: 0 0 2px;
    }
    .dialog-subtitle {
      font-size: 13px; color: var(--text-secondary); margin: 0;
    }
    .dialog-body {
      max-height: 55vh;
      overflow-y: auto;
      padding: 6px 4px 0 0;
    }
    .full-width { width: 100%; margin-bottom: 4px; }
    .color-row {
      display: flex; align-items: center; gap: 12px; margin-bottom: 8px;
    }
    .color-row label { font-size: 14px; color: var(--text-secondary); font-weight: 500; }
    .color-input {
      width: 40px; height: 40px; border: 2px solid var(--border-color, #e0e0e0);
      cursor: pointer; border-radius: 10px; padding: 2px;
    }
    .color-preview {
      width: 24px; height: 24px; border-radius: 50%;
    }
    .section-divider {
      height: 1px;
      background: var(--border-color, #eee);
      margin: 16px 0;
    }
    .schedule-title {
      font-size: 15px; font-weight: 600; color: var(--text-primary);
      margin: 0 0 16px;
      display: flex; align-items: center; gap: 8px;
    }
    .schedule-title mat-icon {
      font-size: 20px; width: 20px; height: 20px; color: var(--primary, #FF385C);
    }
    .schedule-grid { display: flex; flex-direction: column; gap: 4px; }
    .schedule-row {
      display: flex; align-items: center; gap: 16px;
      padding: 10px 12px;
      border-radius: 10px;
      transition: background 0.2s;
    }
    .schedule-row:hover { background: var(--bg-secondary, #f8f8f8); }
    .schedule-row.off { opacity: 0.55; }
    .day-name { font-weight: 500; font-size: 14px; min-width: 70px; display: inline-block; }
    .schedule-times {
      display: flex; align-items: center; gap: 8px; margin-left: auto;
    }
    .time-sep { font-size: 12px; color: var(--text-tertiary); }
    .time-input {
      padding: 8px 10px; border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px; font-size: 13px; font-family: inherit;
      background: var(--bg-primary, #fff); color: var(--text-primary);
      width: 90px; text-align: center;
    }
    .time-input:focus {
      outline: none; border-color: var(--primary, #FF385C);
      box-shadow: 0 0 0 2px rgba(255, 56, 92, 0.1);
    }
    .day-off-label {
      margin-left: auto;
      font-size: 12px; color: var(--text-tertiary);
      font-style: italic;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 20px;
      margin-top: 8px;
      border-top: 1px solid var(--border-color, #eee);
    }
    .btn-dismiss, .btn-confirm {
      border: none; border-radius: 10px; padding: 11px 24px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      font-family: inherit; display: flex; align-items: center; gap: 6px;
      transition: all 0.2s;
    }
    .btn-dismiss {
      background: var(--bg-secondary, #f5f5f5); color: var(--text-secondary, #666);
    }
    .btn-dismiss:hover { background: var(--border-color, #e0e0e0); }
    .btn-confirm {
      background: #FF385C; color: #fff;
    }
    .btn-confirm:hover { background: #e0304f; }
    .btn-confirm:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-confirm mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `]
})
export class ProfessionalEditDialogComponent {
  prof: any;
  isEdit = false;
  dayNames = ['Domingo', 'Segunda', 'Terca', 'Quarta', 'Quinta', 'Sexta', 'Sabado'];

  private dayMap: Record<string, number> = {
    'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3,
    'Thursday': 4, 'Friday': 5, 'Saturday': 6
  };

  constructor(
    public dialogRef: MatDialogRef<ProfessionalEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { professional: Professional | null }
  ) {
    const defaultSchedules = () => Array.from({ length: 7 }, (_, i) => ({
      dayOfWeek: i,
      startTime: i >= 1 && i <= 5 ? '09:00' : '',
      endTime: i >= 1 && i <= 5 ? '18:00' : '',
      isWorking: i >= 1 && i <= 5
    }));

    if (data.professional) {
      this.prof = { ...data.professional };
      this.isEdit = true;
      if (this.prof.schedules && this.prof.schedules.length > 0) {
        // Normalize from API: dayOfWeek string -> number, time "HH:mm:ss" -> "HH:mm"
        const normalized = this.prof.schedules.map((s: any) => ({
          ...s,
          dayOfWeek: typeof s.dayOfWeek === 'string' ? (this.dayMap[s.dayOfWeek] ?? 0) : s.dayOfWeek,
          startTime: s.startTime ? s.startTime.substring(0, 5) : '',
          endTime: s.endTime ? s.endTime.substring(0, 5) : ''
        }));
        // Fill missing days
        const defaults = defaultSchedules();
        this.prof.schedules = defaults.map(d => normalized.find((n: any) => n.dayOfWeek === d.dayOfWeek) || d);
      } else {
        this.prof.schedules = defaultSchedules();
      }
    } else {
      this.prof = {
        name: '', email: '', phone: '', color: '#FF385C', isActive: true,
        schedules: defaultSchedules()
      };
    }
  }

  save(): void {
    this.dialogRef.close(this.prof);
  }
}
