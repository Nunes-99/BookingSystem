import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ProfessionalService } from '../../core/services/professional.service';
import { ServiceService } from '../../core/services/service.service';
import { ClientService } from '../../core/services/client.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { Professional } from '../../core/models/professional.model';
import { ServiceItem } from '../../core/models/service.model';
import { Client } from '../../core/models/client.model';
import { TimeSlot } from '../../core/models/appointment.model';

@Component({
  selector: 'app-novo-agendamento',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule,
    MatSnackBarModule, AvatarComponent
  ],
  template: `
    <div class="wizard fade-in">
      <!-- Header -->
      <div class="wizard-header">
        <h1>Novo Agendamento</h1>
        <p>Siga os passos para criar um novo agendamento</p>
      </div>

      <!-- Step Indicator -->
      <div class="step-indicator">
        <div class="step-track">
          <div class="step-progress" [style.width]="((currentStep - 1) / 3 * 100) + '%'"></div>
        </div>
        <div class="steps">
          <div class="step" *ngFor="let s of steps; let i = index"
            [class.active]="currentStep === i + 1"
            [class.completed]="currentStep > i + 1"
            (click)="goToStep(i + 1)">
            <div class="step-circle">
              <mat-icon *ngIf="currentStep > i + 1">check</mat-icon>
              <span *ngIf="currentStep <= i + 1">{{ i + 1 }}</span>
            </div>
            <span class="step-label hide-mobile">{{ s }}</span>
          </div>
        </div>
      </div>

      <!-- Step 1: Professional -->
      <div class="step-content" *ngIf="currentStep === 1">
        <h2>Escolha o Profissional</h2>
        <p class="step-subtitle">Selecione o profissional para o atendimento</p>
        <div class="selection-grid">
          <div class="selection-card bk-card bk-card-lift" *ngFor="let p of professionals"
            [class.selected]="selectedProf?.id === p.id"
            (click)="selectProfessional(p)">
            <app-avatar [name]="p.name" [color]="p.color" [size]="56"></app-avatar>
            <strong>{{ p.name }}</strong>
            <span class="card-detail">{{ p.email }}</span>
            <div class="selected-check" *ngIf="selectedProf?.id === p.id">
              <mat-icon>check_circle</mat-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Service -->
      <div class="step-content" *ngIf="currentStep === 2">
        <h2>Escolha o Servico</h2>
        <p class="step-subtitle">Selecione o servico desejado</p>
        <div class="selection-grid">
          <div class="selection-card bk-card bk-card-lift service-card" *ngFor="let s of services"
            [class.selected]="selectedService?.id === s.id"
            (click)="selectService(s)">
            <div class="service-icon">
              <mat-icon>design_services</mat-icon>
            </div>
            <strong>{{ s.name }}</strong>
            <div class="service-meta">
              <span class="duration"><mat-icon>schedule</mat-icon> {{ s.durationMinutes }}min</span>
              <span class="price">R$ {{ s.price.toFixed(2) }}</span>
            </div>
            <div class="selected-check" *ngIf="selectedService?.id === s.id">
              <mat-icon>check_circle</mat-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Date & Time -->
      <div class="step-content" *ngIf="currentStep === 3">
        <h2>Data e Horario</h2>
        <p class="step-subtitle">Escolha a data e o horario disponivel</p>

        <div class="datetime-layout">
          <div class="date-picker-section bk-card">
            <h3><mat-icon>calendar_today</mat-icon> Selecione a Data</h3>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Data</mat-label>
              <input matInput [matDatepicker]="picker" [(ngModel)]="selectedDate" [min]="minDate"
                (dateChange)="loadSlots()">
              <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="slots-section bk-card">
            <h3><mat-icon>schedule</mat-icon> Horarios Disponiveis</h3>
            <div class="slots-grid" *ngIf="slots.length > 0">
              <button *ngFor="let s of slots" class="slot-btn"
                [class.available]="s.isAvailable"
                [class.selected]="selectedSlot === s"
                [disabled]="!s.isAvailable"
                (click)="selectedSlot = s">
                {{ s.startTime.substring(0, 5) }}
              </button>
            </div>
            <div class="no-slots" *ngIf="slotsLoaded && slots.length === 0">
              <mat-icon>event_busy</mat-icon>
              <p>Sem horarios disponiveis para esta data</p>
            </div>
            <div class="slots-hint" *ngIf="!slotsLoaded">
              <mat-icon>info</mat-icon>
              <p>Selecione uma data para ver os horarios</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Client & Confirm -->
      <div class="step-content" *ngIf="currentStep === 4">
        <h2>Cliente e Confirmacao</h2>
        <p class="step-subtitle">Selecione o cliente e confirme o agendamento</p>

        <div class="confirm-layout">
          <div class="client-section">
            <div class="search-box bk-card">
              <mat-icon>search</mat-icon>
              <input type="text" placeholder="Buscar cliente por nome ou telefone..."
                [(ngModel)]="clientSearch" (ngModelChange)="onClientSearchChange($event)">
            </div>

            <div class="clients-list" *ngIf="filteredClients.length > 0">
              <div class="client-item" *ngFor="let c of filteredClients"
                [class.selected]="selectedClient?.id === c.id"
                (click)="selectedClient = c">
                <app-avatar [name]="c.name" [size]="36"></app-avatar>
                <div class="client-info">
                  <strong>{{ c.name }}</strong>
                  <span class="client-phone">{{ c.phone }}</span>
                  <span class="client-email">{{ c.email }}</span>
                </div>
                <mat-icon class="check-mark" *ngIf="selectedClient?.id === c.id">check_circle</mat-icon>
              </div>
            </div>

            <mat-form-field appearance="outline" class="full-width" style="margin-top: 16px;" *ngIf="selectedClient">
              <mat-label>Observacoes (opcional)</mat-label>
              <textarea matInput [(ngModel)]="notes" rows="3" placeholder="Adicione observacoes sobre o atendimento..."></textarea>
            </mat-form-field>
          </div>

          <!-- Summary -->
          <div class="summary-card bk-card" *ngIf="selectedClient && selectedProf && selectedService && selectedSlot">
            <h3>Resumo do Agendamento</h3>
            <div class="summary-items">
              <div class="summary-row">
                <mat-icon>person</mat-icon>
                <div><label>Profissional</label><strong>{{ selectedProf.name }}</strong></div>
              </div>
              <div class="summary-row">
                <mat-icon>design_services</mat-icon>
                <div><label>Servico</label><strong>{{ selectedService.name }} ({{ selectedService.durationMinutes }}min)</strong></div>
              </div>
              <div class="summary-row">
                <mat-icon>event</mat-icon>
                <div><label>Data e Hora</label><strong>{{ selectedDate | date:'dd/MM/yyyy' }} as {{ selectedSlot.startTime.substring(0,5) }}</strong></div>
              </div>
              <div class="summary-row">
                <mat-icon>people</mat-icon>
                <div><label>Cliente</label><strong>{{ selectedClient.name }}</strong></div>
              </div>
              <div class="summary-divider"></div>
              <div class="summary-total">
                <span>Total</span>
                <strong>R$ {{ selectedService.price.toFixed(2) }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="wizard-nav">
        <button class="bk-btn bk-btn-secondary" *ngIf="currentStep > 1" (click)="prevStep()">
          <mat-icon>arrow_back</mat-icon> Voltar
        </button>
        <div class="nav-spacer"></div>
        <button class="bk-btn bk-btn-primary" *ngIf="currentStep < 4"
          [disabled]="!canAdvance()" (click)="nextStep()">
          Proximo <mat-icon>arrow_forward</mat-icon>
        </button>
        <button class="bk-btn bk-btn-primary bk-btn-lg" *ngIf="currentStep === 4"
          [disabled]="!selectedClient || saving" (click)="confirm()">
          <mat-icon>check</mat-icon>
          {{ saving ? 'Salvando...' : 'Confirmar Agendamento' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .wizard { max-width: 1000px; margin: 0 auto; }

    .wizard-header {
      margin-bottom: 32px;
    }
    .wizard-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
    .wizard-header p {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 4px 0 0;
    }

    /* Step Indicator */
    .step-indicator {
      position: relative;
      margin-bottom: 40px;
    }
    .step-track {
      position: absolute;
      top: 20px;
      left: 40px;
      right: 40px;
      height: 3px;
      background: var(--border-color);
      border-radius: 2px;
      z-index: 0;
    }
    .step-progress {
      height: 100%;
      background: var(--primary);
      border-radius: 2px;
      transition: width 0.4s ease;
    }
    .steps {
      display: flex;
      justify-content: space-between;
      position: relative;
      z-index: 1;
    }
    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }
    .step-circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--bg-primary);
      border: 2px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 14px;
      color: var(--text-secondary);
      transition: all 0.3s ease;
    }
    .step.active .step-circle {
      border-color: var(--primary);
      background: var(--primary);
      color: #fff;
    }
    .step.completed .step-circle {
      border-color: var(--primary);
      background: var(--primary);
      color: #fff;
    }
    .step.completed .step-circle mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .step-label {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary);
      text-align: center;
    }
    .step.active .step-label { color: var(--primary); font-weight: 600; }
    .step.completed .step-label { color: var(--primary); }

    /* Step Content */
    .step-content {
      animation: fadeIn 0.3s ease;
    }
    .step-content h2 {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 4px;
    }
    .step-subtitle {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 0 0 24px;
    }

    /* Selection Grid */
    .selection-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }
    .selection-card {
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      text-align: center;
      position: relative;
      border: 2px solid transparent;
      transition: all 0.2s ease;
    }
    .selection-card:hover { border-color: var(--border-color); }
    .selection-card.selected {
      border-color: var(--primary);
      background: rgba(255, 56, 92, 0.04);
    }
    .selection-card strong {
      font-size: 15px;
      color: var(--text-primary);
    }
    .card-detail {
      font-size: 13px;
      color: var(--text-secondary);
    }
    .selected-check {
      position: absolute;
      top: 12px;
      right: 12px;
      color: var(--primary);
    }
    .selected-check mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    /* Service Card */
    .service-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(255, 56, 92, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary);
    }
    .service-meta {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-top: 4px;
    }
    .service-meta .duration {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .service-meta .duration mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .service-meta .price {
      font-size: 15px;
      font-weight: 700;
      color: var(--primary);
    }

    /* DateTime Layout */
    .datetime-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .date-picker-section, .slots-section {
      padding: 24px;
    }
    .date-picker-section h3, .slots-section h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    .date-picker-section h3 mat-icon, .slots-section h3 mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--primary);
    }
    .slots-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
      gap: 8px;
    }
    .slot-btn {
      padding: 10px 4px;
      border: 1px solid var(--border-color);
      border-radius: 10px;
      background: var(--bg-primary);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      color: var(--text-secondary);
      font-family: inherit;
    }
    .slot-btn.available { border-color: var(--success); color: var(--success); }
    .slot-btn.available:hover { background: rgba(0, 166, 153, 0.08); }
    .slot-btn.selected {
      background: var(--primary) !important;
      color: #fff !important;
      border-color: var(--primary) !important;
    }
    .slot-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
      text-decoration: line-through;
    }
    .no-slots, .slots-hint {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 32px;
      text-align: center;
      color: var(--text-secondary);
    }
    .no-slots mat-icon, .slots-hint mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--text-tertiary);
    }
    .no-slots p, .slots-hint p { margin: 0; font-size: 14px; }

    /* Confirm layout */
    .confirm-layout {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 24px;
    }
    .client-section {
      min-width: 0;
    }
    .search-box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      margin-bottom: 16px;
    }
    .search-box mat-icon { color: var(--text-secondary); font-size: 20px; }
    .search-box input {
      border: none;
      outline: none;
      font-size: 15px;
      flex: 1;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
    }
    .search-box input::placeholder { color: var(--text-tertiary); }
    .clients-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 320px;
      overflow-y: auto;
      padding: 4px;
    }
    .client-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px 18px;
      cursor: pointer;
      border: 2px solid var(--border-color);
      border-radius: 12px;
      transition: all 0.2s;
      background: var(--card-bg);
      box-shadow: var(--card-shadow);
    }
    .client-item:hover {
      border-color: var(--primary);
      background: rgba(255, 56, 92, 0.02);
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }
    .client-item.selected {
      border-color: var(--primary);
      background: rgba(255, 56, 92, 0.06);
      box-shadow: 0 2px 12px rgba(255, 56, 92, 0.12);
    }
    .client-info { flex: 1; min-width: 0; }
    .client-info strong { display: block; font-size: 15px; color: var(--text-primary); margin-bottom: 4px; }
    .client-phone { font-size: 13px; color: var(--text-secondary); display: block; }
    .client-email { font-size: 12px; color: var(--text-tertiary); display: block; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .check-mark { color: var(--primary) !important; }

    /* Summary */
    .summary-card {
      padding: 24px;
      position: sticky;
      top: 104px;
    }
    .summary-card h3 {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 20px;
    }
    .summary-items {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .summary-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .summary-row mat-icon {
      color: var(--primary);
      margin-top: 2px;
    }
    .summary-row label {
      display: block;
      font-size: 12px;
      color: var(--text-secondary);
      margin-bottom: 2px;
    }
    .summary-row strong {
      font-size: 14px;
      color: var(--text-primary);
    }
    .summary-divider {
      height: 1px;
      background: var(--border-color);
    }
    .summary-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .summary-total span { font-size: 14px; color: var(--text-secondary); }
    .summary-total strong { font-size: 24px; color: var(--primary); }

    /* Nav */
    .wizard-nav {
      display: flex;
      align-items: center;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid var(--border-color);
    }
    .nav-spacer { flex: 1; }
    .full-width { width: 100%; }

    @media (max-width: 768px) {
      .datetime-layout { grid-template-columns: 1fr; }
      .confirm-layout { grid-template-columns: 1fr; }
      .selection-grid { grid-template-columns: 1fr 1fr; }
    }
  `]
})
export class NovoAgendamentoComponent implements OnInit, OnDestroy {
  steps = ['Profissional', 'Servico', 'Data e Hora', 'Confirmar'];
  currentStep = 1;

  professionals: Professional[] = [];
  services: ServiceItem[] = [];
  slots: TimeSlot[] = [];
  filteredClients: Client[] = [];
  clientSearch = '';
  notes = '';
  saving = false;
  slotsLoaded = false;

  selectedProf: Professional | null = null;
  selectedService: ServiceItem | null = null;
  selectedDate = new Date();
  selectedSlot: TimeSlot | null = null;
  selectedClient: Client | null = null;
  minDate = new Date();

  private destroy$ = new Subject<void>();
  private clientSearch$ = new Subject<string>();

  constructor(
    private profService: ProfessionalService,
    private serviceService: ServiceService,
    private clientService: ClientService,
    private apptService: AppointmentService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.profService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: p => this.professionals = p,
      error: () => this.snackBar.open('Erro ao carregar profissionais', 'OK', { duration: 3000 })
    });
    this.serviceService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: s => this.services = s,
      error: () => this.snackBar.open('Erro ao carregar servicos', 'OK', { duration: 3000 })
    });

    this.clientSearch$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.clientService.getAll(term || undefined, 1, 20).pipe(takeUntil(this.destroy$)).subscribe({
        next: r => this.filteredClients = r.items,
        error: () => this.snackBar.open('Erro ao buscar clientes', 'OK', { duration: 3000 })
      });
    });

    this.clientSearch$.next('');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectProfessional(p: Professional): void {
    this.selectedProf = p;
  }

  selectService(s: ServiceItem): void {
    this.selectedService = s;
  }

  canAdvance(): boolean {
    switch (this.currentStep) {
      case 1: return !!this.selectedProf;
      case 2: return !!this.selectedService;
      case 3: return !!this.selectedSlot;
      default: return false;
    }
  }

  nextStep(): void {
    if (this.currentStep < 4 && this.canAdvance()) {
      this.currentStep++;
      if (this.currentStep === 3 && this.selectedProf && this.selectedService) {
        this.loadSlots();
      }
    }
  }

  prevStep(): void {
    if (this.currentStep > 1) this.currentStep--;
  }

  goToStep(step: number): void {
    if (step < this.currentStep) this.currentStep = step;
  }

  onClientSearchChange(value: string): void {
    this.clientSearch$.next(value);
  }

  private formatDate(d: any): string {
    if (d && d.format) return d.format('YYYY-MM-DD');
    const dt = new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  loadSlots(): void {
    if (!this.selectedProf || !this.selectedService) return;
    this.slotsLoaded = false;
    const dateStr = this.formatDate(this.selectedDate);
    this.profService.getAvailableSlots(this.selectedProf.id, dateStr, this.selectedService.id)
      .pipe(takeUntil(this.destroy$)).subscribe({
        next: s => { this.slots = s; this.slotsLoaded = true; this.selectedSlot = null; },
        error: () => this.snackBar.open('Erro ao carregar horarios disponiveis', 'OK', { duration: 3000 })
      });
  }

  confirm(): void {
    this.saving = true;
    const [h, m] = this.selectedSlot!.startTime.split(':').map(Number);
    const dateStr = this.formatDate(this.selectedDate);
    const localIso = `${dateStr}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
    this.apptService.create({
      clientId: this.selectedClient!.id,
      professionalId: this.selectedProf!.id,
      serviceId: this.selectedService!.id,
      startDateTime: localIso,
      notes: this.notes || null
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.snackBar.open('Agendamento criado com sucesso!', 'OK', { duration: 2000 });
        this.router.navigate(['/agenda']);
      },
      error: (e: any) => {
        this.saving = false;
        this.snackBar.open(e.error?.error || 'Erro ao criar agendamento', 'OK', { duration: 3000 });
      }
    });
  }
}
