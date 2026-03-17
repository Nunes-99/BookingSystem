import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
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
  selector: 'app-novo-agendamento', standalone: true,
  imports: [CommonModule, FormsModule, MatStepperModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule, MatAutocompleteModule,
    MatSnackBarModule, AvatarComponent],
  template: `
    <h1 class="page-title">Novo Agendamento</h1>
    <mat-stepper linear #stepper>
      <mat-step label="Profissional e Serviço">
        <h3>Escolha o profissional</h3>
        <div class="grid-3">
          <mat-card *ngFor="let p of professionals" class="select-card" [class.selected]="selectedProf?.id===p.id" (click)="selectedProf=p">
            <app-avatar [name]="p.name" [color]="p.color" [size]="48"></app-avatar>
            <span>{{p.name}}</span>
          </mat-card>
        </div>
        <h3>Escolha o serviço</h3>
        <div class="grid-3">
          <mat-card *ngFor="let s of services" class="select-card" [class.selected]="selectedService?.id===s.id" (click)="selectedService=s">
            <strong>{{s.name}}</strong>
            <span>{{s.durationMinutes}}min - R$ {{s.price}}</span>
          </mat-card>
        </div>
        <div class="step-actions"><button mat-raised-button color="primary" matStepperNext [disabled]="!selectedProf||!selectedService">Próximo</button></div>
      </mat-step>

      <mat-step label="Data e Horário">
        <div class="date-slot-row">
          <mat-form-field appearance="outline">
            <mat-label>Data</mat-label>
            <input matInput [matDatepicker]="picker" [(ngModel)]="selectedDate" (dateChange)="loadSlots()">
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
          <div class="slots-grid" *ngIf="slots.length > 0">
            <button *ngFor="let s of slots" mat-stroked-button [class.available]="s.isAvailable" [class.selected]="selectedSlot===s"
              [disabled]="!s.isAvailable" (click)="selectedSlot=s">{{s.startTime.substring(0,5)}}</button>
          </div>
          <p *ngIf="slotsLoaded && slots.length === 0" class="no-slots">Sem horários disponíveis para esta data</p>
        </div>
        <div class="step-actions"><button mat-button matStepperPrevious>Voltar</button><button mat-raised-button color="primary" matStepperNext [disabled]="!selectedSlot">Próximo</button></div>
      </mat-step>

      <mat-step label="Cliente e Confirmação">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Buscar Cliente</mat-label>
          <input matInput [(ngModel)]="clientSearch" (ngModelChange)="searchClients()">
        </mat-form-field>
        <div class="clients-list">
          <mat-card *ngFor="let c of filteredClients" class="select-card" [class.selected]="selectedClient?.id===c.id" (click)="selectedClient=c">
            <app-avatar [name]="c.name" [size]="32"></app-avatar> <span>{{c.name}} - {{c.phone}}</span>
          </mat-card>
        </div>
        <mat-form-field appearance="outline" class="full-width" *ngIf="selectedClient">
          <mat-label>Observações</mat-label>
          <textarea matInput [(ngModel)]="notes" rows="2"></textarea>
        </mat-form-field>
        <mat-card *ngIf="selectedClient && selectedProf && selectedService && selectedSlot" class="summary-card">
          <h3>Resumo</h3>
          <p><strong>Profissional:</strong> {{selectedProf.name}}</p>
          <p><strong>Serviço:</strong> {{selectedService.name}} ({{selectedService.durationMinutes}}min)</p>
          <p><strong>Data/Hora:</strong> {{selectedDate | date:'dd/MM/yyyy'}} às {{selectedSlot.startTime.substring(0,5)}}</p>
          <p><strong>Cliente:</strong> {{selectedClient.name}}</p>
          <p><strong>Valor:</strong> R$ {{selectedService.price}}</p>
        </mat-card>
        <div class="step-actions"><button mat-button matStepperPrevious>Voltar</button>
          <button mat-raised-button color="primary" [disabled]="!selectedClient||saving" (click)="confirm()">{{saving?'Salvando...':'Confirmar'}}</button></div>
      </mat-step>
    </mat-stepper>
  `,
  styles: [`
    .page-title{color:#14532D;margin-bottom:24px}
    .grid-3{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:16px}
    .select-card{padding:16px;border-radius:12px;cursor:pointer;display:flex;align-items:center;gap:12px;transition:all .2s}
    .select-card:hover{box-shadow:0 4px 12px rgba(0,0,0,.1)} .select-card.selected{border:2px solid #14532D;background:#F0FDF4}
    .step-actions{margin-top:16px;display:flex;gap:12px}
    .date-slot-row{margin-bottom:16px}
    .slots-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:8px;margin-top:12px}
    .slots-grid button{font-size:14px} .slots-grid .available{border-color:#10b981;color:#166534} .slots-grid .selected{background:#14532D!important;color:#fff!important}
    .no-slots{color:#666;text-align:center;padding:16px}
    .full-width{width:100%} .clients-list{display:flex;flex-direction:column;gap:8px;margin-bottom:16px;max-height:200px;overflow-y:auto}
    .summary-card{padding:16px;border-radius:12px;background:#F0FDF4;margin-bottom:16px}
    .summary-card h3{margin:0 0 8px;color:#14532D} .summary-card p{margin:4px 0}
  `]
})
export class NovoAgendamentoComponent implements OnInit {
  professionals: Professional[] = []; services: ServiceItem[] = []; slots: TimeSlot[] = [];
  filteredClients: Client[] = []; clientSearch = ''; notes = ''; saving = false; slotsLoaded = false;
  selectedProf: Professional | null = null; selectedService: ServiceItem | null = null;
  selectedDate = new Date(); selectedSlot: TimeSlot | null = null; selectedClient: Client | null = null;

  constructor(private profService: ProfessionalService, private serviceService: ServiceService,
    private clientService: ClientService, private apptService: AppointmentService,
    private router: Router, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.profService.getAll().subscribe(p => this.professionals = p);
    this.serviceService.getAll().subscribe(s => this.services = s);
    this.searchClients();
  }
  loadSlots(): void {
    if (!this.selectedProf || !this.selectedService) return;
    const dateStr = this.selectedDate.toISOString().split('T')[0];
    this.profService.getAvailableSlots(this.selectedProf.id, dateStr, this.selectedService.id).subscribe(s => { this.slots = s; this.slotsLoaded = true; this.selectedSlot = null; });
  }
  searchClients(): void {
    this.clientService.getAll(this.clientSearch || undefined, 1, 20).subscribe(r => this.filteredClients = r.items);
  }
  confirm(): void {
    this.saving = true;
    const [h, m] = this.selectedSlot!.startTime.split(':').map(Number);
    const dt = new Date(this.selectedDate);
    dt.setHours(h, m, 0, 0);
    const localIso = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00`;
    this.apptService.create({
      clientId: this.selectedClient!.id, professionalId: this.selectedProf!.id,
      serviceId: this.selectedService!.id, startDateTime: localIso, notes: this.notes || null
    }).subscribe({
      next: () => { this.snackBar.open('Agendamento criado!', 'OK', { duration: 2000 }); this.router.navigate(['/agenda']); },
      error: (e: any) => { this.saving = false; this.snackBar.open(e.error?.error || 'Erro', 'OK', { duration: 3000 }); }
    });
  }
}
