import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { Subject, takeUntil } from 'rxjs';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { AppointmentService } from '../../core/services/appointment.service';
import { ProfessionalService } from '../../core/services/professional.service';
import { SignalRService } from '../../core/services/signalr.service';
import { Appointment } from '../../core/models/appointment.model';
import { Professional } from '../../core/models/professional.model';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule,
    MatDialogModule, MatSnackBarModule, MatTooltipModule, MatSelectModule, MatFormFieldModule,
    MatDatepickerModule, MatNativeDateModule, MatInputModule,
    AvatarComponent, StatusBadgeComponent
  ],
  template: `
    <div class="agenda fade-in">
      <!-- Page Header -->
      <div class="page-top">
        <div class="page-title-section">
          <h1>Agenda</h1>
          <p>Gerencie seus agendamentos do dia</p>
        </div>
        <a routerLink="/novo-agendamento" class="bk-btn bk-btn-primary">
          <mat-icon>add</mat-icon> Novo Agendamento
        </a>
      </div>

      <!-- Filter Bar -->
      <div class="filter-bar bk-card">
        <div class="date-nav">
          <button class="bk-btn bk-btn-ghost bk-btn-icon" (click)="prevDay()">
            <mat-icon>chevron_left</mat-icon>
          </button>
          <div class="date-display" (click)="datePickerInput.click()">
            <mat-icon>calendar_today</mat-icon>
            <span class="date-text">{{ formatDate(currentDate) }}</span>
            <input #datePickerInput [matDatepicker]="picker" [(ngModel)]="currentDate"
              (dateChange)="loadAppointments()" style="width:0;height:0;visibility:hidden;position:absolute;">
            <mat-datepicker #picker></mat-datepicker>
          </div>
          <button class="bk-btn bk-btn-ghost bk-btn-icon" (click)="nextDay()">
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button class="bk-btn bk-btn-secondary bk-btn-sm" (click)="goToday()">Hoje</button>
        </div>

        <div class="filter-chips">
          <div class="filter-group">
            <mat-form-field appearance="outline" class="filter-select">
              <mat-label>Profissional</mat-label>
              <mat-select [(ngModel)]="selectedProfId" (selectionChange)="loadAppointments()">
                <mat-option [value]="0">Todos</mat-option>
                <mat-option *ngFor="let p of professionals" [value]="p.id">{{ p.name }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="status-chips">
            <span class="bk-chip" [class.active]="selectedStatus === ''" (click)="filterStatus('')">Todos</span>
            <span class="bk-chip" [class.active]="selectedStatus === 'Scheduled'" (click)="filterStatus('Scheduled')">Agendados</span>
            <span class="bk-chip" [class.active]="selectedStatus === 'Confirmed'" (click)="filterStatus('Confirmed')">Confirmados</span>
            <span class="bk-chip" [class.active]="selectedStatus === 'InProgress'" (click)="filterStatus('InProgress')">Em andamento</span>
            <span class="bk-chip" [class.active]="selectedStatus === 'Completed'" (click)="filterStatus('Completed')">Concluidos</span>
            <span class="bk-chip" [class.active]="selectedStatus === 'Cancelled'" (click)="filterStatus('Cancelled')">Cancelados</span>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-state" *ngIf="loading">
        <div class="skeleton-card" *ngFor="let i of [1,2,3,4]">
          <div class="sk-line" style="width:80px; height:16px;"></div>
          <div class="sk-content">
            <div class="sk-line" style="width:60%; height:18px;"></div>
            <div class="sk-line" style="width:40%; height:14px; margin-top:8px;"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="!loading && filteredAppointments.length === 0">
        <div class="empty-icon">
          <mat-icon>event_busy</mat-icon>
        </div>
        <h3>Nenhum agendamento encontrado</h3>
        <p>Nao ha agendamentos para este dia com os filtros selecionados.</p>
        <a routerLink="/novo-agendamento" class="bk-btn bk-btn-primary" style="margin-top: 16px;">
          <mat-icon>add</mat-icon> Criar Agendamento
        </a>
      </div>

      <!-- Appointment Cards -->
      <div class="appointments-list" *ngIf="!loading && filteredAppointments.length > 0">
        <div class="appt-card bk-card" *ngFor="let a of filteredAppointments; let i = index"
          [style.animation-delay]="(i * 0.05) + 's'" [style.border-left-color]="a.professionalColor">

          <div class="appt-time-block">
            <span class="time-start">{{ a.startDateTime | date:'HH:mm' }}</span>
            <div class="time-divider"></div>
            <span class="time-end">{{ a.endDateTime | date:'HH:mm' }}</span>
          </div>

          <div class="appt-body">
            <div class="appt-top-row">
              <div class="appt-client-info">
                <app-avatar [name]="a.professionalName" [color]="a.professionalColor" [size]="36"></app-avatar>
                <div>
                  <strong class="client-name">{{ a.clientName }}</strong>
                  <span class="service-detail">{{ a.serviceName }} &middot; {{ a.durationMinutes }}min &middot; R$ {{ a.price?.toFixed(2) }}</span>
                </div>
              </div>
              <app-status-badge [status]="a.status"></app-status-badge>
            </div>

            <div class="appt-meta">
              <span class="meta-item">
                <mat-icon>person</mat-icon>
                {{ a.professionalName }}
              </span>
              <span class="meta-item" *ngIf="a.notes">
                <mat-icon>notes</mat-icon>
                {{ a.notes }}
              </span>
              <span class="meta-item cancel-reason" *ngIf="a.cancelReason">
                <mat-icon>info</mat-icon>
                Motivo: {{ a.cancelReason }}
              </span>
            </div>
          </div>

          <div class="appt-actions">
            <button *ngIf="a.status === 'Scheduled'" class="action-btn confirm"
              matTooltip="Confirmar" [disabled]="isActionLoading(a.id, 'Confirmed')"
              (click)="updateStatus(a, 'Confirmed')">
              <mat-icon>{{ isActionLoading(a.id, 'Confirmed') ? 'hourglass_empty' : 'check_circle' }}</mat-icon>
            </button>
            <button *ngIf="a.status === 'Confirmed'" class="action-btn start"
              matTooltip="Iniciar" [disabled]="isActionLoading(a.id, 'InProgress')"
              (click)="updateStatus(a, 'InProgress')">
              <mat-icon>{{ isActionLoading(a.id, 'InProgress') ? 'hourglass_empty' : 'play_circle' }}</mat-icon>
            </button>
            <button *ngIf="a.status === 'InProgress'" class="action-btn finish"
              matTooltip="Finalizar" [disabled]="isActionLoading(a.id, 'Completed')"
              (click)="updateStatus(a, 'Completed')">
              <mat-icon>{{ isActionLoading(a.id, 'Completed') ? 'hourglass_empty' : 'task_alt' }}</mat-icon>
            </button>
            <button *ngIf="a.status !== 'Cancelled' && a.status !== 'Completed'" class="action-btn cancel"
              matTooltip="Cancelar" [disabled]="isActionLoading(a.id, 'Cancelled')"
              (click)="cancelAppointment(a)">
              <mat-icon>{{ isActionLoading(a.id, 'Cancelled') ? 'hourglass_empty' : 'cancel' }}</mat-icon>
            </button>
          </div>
        </div>
      </div>

      <!-- Count -->
      <div class="results-count" *ngIf="!loading && filteredAppointments.length > 0">
        {{ filteredAppointments.length }} agendamento{{ filteredAppointments.length > 1 ? 's' : '' }}
      </div>
    </div>
  `,
  styles: [`
    .page-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .page-title-section h1 {
      font-size: 28px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
    .page-title-section p {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 4px 0 0;
    }

    /* Filter Bar */
    .filter-bar {
      padding: 16px 20px;
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .date-nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .date-display {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 8px 16px;
      border-radius: 12px;
      transition: background 0.2s;
      position: relative;
    }
    .date-display:hover { background: var(--bg-secondary); }
    .date-display mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--primary);
    }
    .date-text {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      text-transform: capitalize;
      min-width: 240px;
    }
    .filter-chips {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .filter-select {
      width: 180px;
    }
    .filter-select .mat-mdc-form-field-subscript-wrapper { display: none; }
    .status-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* Loading */
    .loading-state {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .skeleton-card {
      display: flex;
      gap: 16px;
      background: var(--card-bg);
      border-radius: 16px;
      padding: 20px;
      box-shadow: var(--card-shadow);
      align-items: center;
    }
    .sk-content { flex: 1; }
    .sk-line {
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%;
      animation: shimmer 1.5s infinite;
      border-radius: 6px;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Empty State */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px 24px;
      text-align: center;
    }
    .empty-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--bg-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }
    .empty-icon mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: var(--text-tertiary);
    }
    .empty-state h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 8px;
    }
    .empty-state p {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 0;
    }

    /* Appointment Cards */
    .appointments-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .appt-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 20px;
      border-left: 4px solid;
      animation: fadeIn 0.3s ease forwards;
      opacity: 0;
    }
    .appt-time-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 56px;
      gap: 4px;
    }
    .time-start {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .time-divider {
      width: 2px;
      height: 16px;
      background: var(--border-color);
      border-radius: 1px;
    }
    .time-end {
      font-size: 13px;
      color: var(--text-secondary);
    }
    .appt-body { flex: 1; min-width: 0; }
    .appt-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }
    .appt-client-info {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .client-name {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary);
      display: block;
    }
    .service-detail {
      font-size: 13px;
      color: var(--text-secondary);
      display: block;
      margin-top: 2px;
    }
    .appt-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .meta-item mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .cancel-reason { color: var(--danger); }
    .cancel-reason mat-icon { color: var(--danger); }

    /* Action Buttons */
    .appt-actions {
      display: flex;
      gap: 6px;
    }
    .action-btn {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      background: transparent;
    }
    .action-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .action-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .action-btn.confirm { color: #00A699; }
    .action-btn.confirm:hover:not(:disabled) { background: rgba(0, 166, 153, 0.1); }
    .action-btn.start { color: #428BFF; }
    .action-btn.start:hover:not(:disabled) { background: rgba(66, 139, 255, 0.1); }
    .action-btn.finish { color: #9B59B6; }
    .action-btn.finish:hover:not(:disabled) { background: rgba(155, 89, 182, 0.1); }
    .action-btn.cancel { color: var(--danger); }
    .action-btn.cancel:hover:not(:disabled) { background: rgba(255, 56, 92, 0.1); }

    .results-count {
      text-align: center;
      padding: 16px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    /* Responsive */
    @media (max-width: 768px) {
      .appt-card { flex-direction: column; align-items: flex-start; }
      .appt-time-block { flex-direction: row; gap: 8px; }
      .time-divider { width: 16px; height: 2px; }
      .date-text { font-size: 14px; min-width: auto; }
      .status-chips { overflow-x: auto; flex-wrap: nowrap; }
      .filter-chips { flex-direction: column; align-items: flex-start; }
    }
  `]
})
export class AgendaComponent implements OnInit, OnDestroy {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  professionals: Professional[] = [];
  loading = true;
  currentDate = new Date();
  selectedProfId = 0;
  selectedStatus = '';

  private destroy$ = new Subject<void>();
  private loadingActions = new Map<string, boolean>();

  constructor(
    private apptService: AppointmentService,
    private profService: ProfessionalService,
    private signalR: SignalRService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.signalR.start();
    this.profService.getAll().pipe(takeUntil(this.destroy$)).subscribe(p => this.professionals = p);
    this.loadAppointments();
    this.signalR.onAppointmentUpdated().pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAppointments());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  isActionLoading(appointmentId: number, action: string): boolean {
    return this.loadingActions.get(`${appointmentId}_${action}`) === true;
  }

  private setActionLoading(appointmentId: number, action: string, loading: boolean): void {
    if (loading) {
      this.loadingActions.set(`${appointmentId}_${action}`, true);
    } else {
      this.loadingActions.delete(`${appointmentId}_${action}`);
    }
  }

  loadAppointments(): void {
    this.loading = true;
    const dateStr = this.currentDate.toISOString().split('T')[0];
    this.signalR.joinDateGroup(dateStr);
    const profId = this.selectedProfId || undefined;
    const status = this.selectedStatus || undefined;
    this.apptService.getAll(dateStr, profId, status).pipe(takeUntil(this.destroy$)).subscribe({
      next: a => {
        this.appointments = a;
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Erro ao carregar agendamentos', 'OK', { duration: 3000 });
      }
    });
  }

  applyFilters(): void {
    let result = [...this.appointments];
    if (this.selectedProfId) {
      result = result.filter(a => a.professionalId === this.selectedProfId);
    }
    if (this.selectedStatus) {
      result = result.filter(a => a.status === this.selectedStatus);
    }
    this.filteredAppointments = result;
  }

  filterStatus(status: string): void {
    this.selectedStatus = status;
    this.applyFilters();
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  goToday(): void {
    this.currentDate = new Date();
    this.loadAppointments();
  }

  prevDay(): void {
    this.currentDate = new Date(this.currentDate.getTime() - 86400000);
    this.loadAppointments();
  }

  nextDay(): void {
    this.currentDate = new Date(this.currentDate.getTime() + 86400000);
    this.loadAppointments();
  }

  updateStatus(a: Appointment, status: string): void {
    this.setActionLoading(a.id, status, true);
    this.apptService.updateStatus(a.id, status).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.setActionLoading(a.id, status, false);
        this.snackBar.open('Status atualizado', 'OK', { duration: 2000 });
        this.loadAppointments();
      },
      error: (e: any) => {
        this.setActionLoading(a.id, status, false);
        this.snackBar.open(e.error?.error || 'Erro ao atualizar status', 'OK', { duration: 3000 });
      }
    });
  }

  cancelAppointment(a: Appointment): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: { title: 'Cancelar Agendamento', message: 'Essa acao nao pode ser desfeita. Informe o motivo do cancelamento:', confirmText: 'Confirmar Cancelamento', isDestructive: true, requireReason: true }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((r: any) => {
      if (r?.confirmed) {
        this.setActionLoading(a.id, 'Cancelled', true);
        this.apptService.updateStatus(a.id, 'Cancelled', r.reason).pipe(takeUntil(this.destroy$)).subscribe({
          next: () => {
            this.setActionLoading(a.id, 'Cancelled', false);
            this.snackBar.open('Agendamento cancelado', 'OK', { duration: 2000 });
            this.loadAppointments();
          },
          error: (e: any) => {
            this.setActionLoading(a.id, 'Cancelled', false);
            this.snackBar.open(e.error?.error || 'Erro ao cancelar agendamento', 'OK', { duration: 3000 });
          }
        });
      }
    });
  }
}
