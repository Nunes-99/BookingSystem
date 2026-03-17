import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { AppointmentService } from '../../core/services/appointment.service';
import { SignalRService } from '../../core/services/signalr.service';
import { Appointment } from '../../core/models/appointment.model';

@Component({
  selector: 'app-agenda', standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatDialogModule, MatSnackBarModule,
    PageHeaderComponent, AvatarComponent, StatusBadgeComponent, LoadingSkeletonComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Agenda" actionLabel="Novo Agendamento" actionRoute="/novo-agendamento">
      <button mat-icon-button (click)="prevDay()"><mat-icon>chevron_left</mat-icon></button>
      <span class="date-label">{{ currentDate | date:'EEEE, dd/MM/yyyy':'':'pt-BR' }}</span>
      <button mat-icon-button (click)="nextDay()"><mat-icon>chevron_right</mat-icon></button>
    </app-page-header>

    <app-loading-skeleton *ngIf="loading" [rows]="4" type="table"></app-loading-skeleton>
    <app-empty-state *ngIf="!loading && appointments.length === 0" icon="event_busy"
      title="Nenhum agendamento" subtitle="Nenhum agendamento para este dia"></app-empty-state>

    <div class="timeline" *ngIf="!loading && appointments.length > 0">
      <mat-card *ngFor="let a of appointments" class="appt-card" [style.borderLeftColor]="a.professionalColor">
        <div class="appt-time">
          <span>{{ a.startDateTime | date:'HH:mm' }}</span>
          <span class="time-end">{{ a.endDateTime | date:'HH:mm' }}</span>
        </div>
        <div class="appt-info">
          <div class="appt-header">
            <app-avatar [name]="a.professionalName" [color]="a.professionalColor" [size]="32"></app-avatar>
            <div>
              <strong>{{ a.clientName }}</strong>
              <span class="service-name">{{ a.serviceName }} ({{ a.durationMinutes }}min)</span>
            </div>
          </div>
          <div class="appt-footer">
            <app-status-badge [status]="a.status"></app-status-badge>
            <span class="prof-name">{{ a.professionalName }}</span>
          </div>
        </div>
        <div class="appt-actions">
          <button mat-icon-button *ngIf="a.status==='Scheduled'" (click)="updateStatus(a, 'Confirmed')"><mat-icon color="primary">check</mat-icon></button>
          <button mat-icon-button *ngIf="a.status==='Confirmed'" (click)="updateStatus(a, 'InProgress')"><mat-icon color="accent">play_arrow</mat-icon></button>
          <button mat-icon-button *ngIf="a.status==='InProgress'" (click)="updateStatus(a, 'Completed')"><mat-icon color="primary">done_all</mat-icon></button>
          <button mat-icon-button *ngIf="a.status!=='Cancelled'&&a.status!=='Completed'" (click)="cancelAppointment(a)"><mat-icon color="warn">cancel</mat-icon></button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .date-label{font-size:16px;font-weight:500;color:#14532D;min-width:250px;text-align:center}
    .timeline{display:flex;flex-direction:column;gap:12px}
    .appt-card{border-radius:12px;border-left:4px solid;display:flex;align-items:center;padding:16px;gap:16px}
    .appt-time{display:flex;flex-direction:column;align-items:center;min-width:60px;font-weight:600;color:#14532D}
    .time-end{font-size:12px;color:#666;font-weight:400}
    .appt-info{flex:1}
    .appt-header{display:flex;align-items:center;gap:8px;margin-bottom:8px}
    .appt-header strong{display:block;font-size:15px} .service-name{font-size:13px;color:#666;display:block}
    .appt-footer{display:flex;align-items:center;gap:12px}
    .prof-name{font-size:13px;color:#666}
    .appt-actions{display:flex;gap:4px}
  `]
})
export class AgendaComponent implements OnInit, OnDestroy {
  appointments: Appointment[] = []; loading = true; currentDate = new Date(); private sub?: Subscription;

  constructor(private apptService: AppointmentService, private signalR: SignalRService,
    private dialog: MatDialog, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.signalR.start();
    this.loadAppointments();
    this.sub = this.signalR.onAppointmentUpdated().subscribe(() => this.loadAppointments());
  }
  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  loadAppointments(): void {
    this.loading = true;
    const dateStr = this.currentDate.toISOString().split('T')[0];
    this.signalR.joinDateGroup(dateStr);
    this.apptService.getAll(dateStr).subscribe({
      next: a => { this.appointments = a; this.loading = false; },
      error: () => this.loading = false
    });
  }
  prevDay(): void { this.currentDate = new Date(this.currentDate.getTime() - 86400000); this.loadAppointments(); }
  nextDay(): void { this.currentDate = new Date(this.currentDate.getTime() + 86400000); this.loadAppointments(); }

  updateStatus(a: Appointment, status: string): void {
    this.apptService.updateStatus(a.id, status).subscribe({
      next: () => { this.snackBar.open('Status atualizado', 'OK', { duration: 2000 }); this.loadAppointments(); }
    });
  }
  cancelAppointment(a: Appointment): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Cancelar Agendamento', message: 'Informe o motivo do cancelamento:', confirmText: 'Cancelar', isDestructive: true, requireReason: true }
    });
    ref.afterClosed().subscribe((r: any) => {
      if (r?.confirmed) this.apptService.updateStatus(a.id, 'Cancelled', r.reason).subscribe({
        next: () => { this.snackBar.open('Agendamento cancelado', 'OK', { duration: 2000 }); this.loadAppointments(); }
      });
    });
  }
}
