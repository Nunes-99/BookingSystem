import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardData } from '../../core/models/dashboard.model';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="dashboard fade-in">
      <!-- Hero Greeting -->
      <div class="hero">
        <div class="hero-text">
          <h1>{{ greeting }}, {{ firstName }}!</h1>
          <p>Aqui esta o resumo do seu dia. Vamos comecar?</p>
        </div>
        <div class="hero-actions">
          <a routerLink="/novo-agendamento" class="bk-btn bk-btn-primary bk-btn-lg">
            <mat-icon>add</mat-icon> Novo Agendamento
          </a>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        <div class="bk-kpi" *ngIf="data">
          <div class="bk-kpi-icon" style="background: rgba(255, 56, 92, 0.1); color: #FF385C;">
            <mat-icon>event</mat-icon>
          </div>
          <div class="bk-kpi-value">{{ data.stats.todayAppointments }}</div>
          <div class="bk-kpi-label">Agendamentos Hoje</div>
          <div class="bk-kpi-change" [class.up]="(data.stats.todayAppointmentsChange ?? 0) >= 0" [class.down]="(data.stats.todayAppointmentsChange ?? 0) < 0" *ngIf="data.stats.todayAppointmentsChange != null">
            <mat-icon>{{ (data.stats.todayAppointmentsChange ?? 0) >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
            {{ data.stats.todayAppointmentsChange }}% vs ontem
          </div>
        </div>

        <div class="bk-kpi" *ngIf="data">
          <div class="bk-kpi-icon" style="background: rgba(0, 166, 153, 0.1); color: #00A699;">
            <mat-icon>payments</mat-icon>
          </div>
          <div class="bk-kpi-value">R$ {{ formatCurrency(data.stats.monthRevenue) }}</div>
          <div class="bk-kpi-label">Receita do Mes</div>
          <div class="bk-kpi-change" [class.up]="(data.stats.monthRevenueChange ?? 0) >= 0" [class.down]="(data.stats.monthRevenueChange ?? 0) < 0" *ngIf="data.stats.monthRevenueChange != null">
            <mat-icon>{{ (data.stats.monthRevenueChange ?? 0) >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
            {{ data.stats.monthRevenueChange }}% vs mes anterior
          </div>
        </div>

        <div class="bk-kpi" *ngIf="data">
          <div class="bk-kpi-icon" style="background: rgba(66, 139, 255, 0.1); color: #428BFF;">
            <mat-icon>pie_chart</mat-icon>
          </div>
          <div class="bk-kpi-value">{{ data.stats.occupancyRate }}%</div>
          <div class="bk-kpi-label">Taxa de Ocupacao</div>
          <div class="bk-kpi-change" [class.up]="(data.stats.occupancyRateChange ?? 0) >= 0" [class.down]="(data.stats.occupancyRateChange ?? 0) < 0" *ngIf="data.stats.occupancyRateChange != null">
            <mat-icon>{{ (data.stats.occupancyRateChange ?? 0) >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
            {{ data.stats.occupancyRateChange }}%
          </div>
        </div>

        <div class="bk-kpi" *ngIf="data">
          <div class="bk-kpi-icon" style="background: rgba(255, 180, 0, 0.1); color: #FFB400;">
            <mat-icon>group</mat-icon>
          </div>
          <div class="bk-kpi-value">{{ data.stats.activeClients }}</div>
          <div class="bk-kpi-label">Clientes Ativos</div>
          <div class="bk-kpi-change" [class.up]="(data.stats.activeClientsChange ?? 0) >= 0" [class.down]="(data.stats.activeClientsChange ?? 0) < 0" *ngIf="data.stats.activeClientsChange != null">
            <mat-icon>{{ (data.stats.activeClientsChange ?? 0) >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
            {{ data.stats.activeClientsChange }}% novos
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-grid">
        <div class="chart-card bk-card">
          <h3>Agendamentos por Dia</h3>
          <div class="chart-wrapper">
            <canvas #lineChart></canvas>
          </div>
        </div>
        <div class="chart-card bk-card">
          <h3>Servicos Mais Populares</h3>
          <div class="chart-wrapper">
            <canvas #barChart></canvas>
          </div>
        </div>
        <div class="chart-card bk-card chart-small">
          <h3>Status dos Agendamentos</h3>
          <div class="chart-wrapper donut-wrapper">
            <canvas #donutChart></canvas>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <h3>Acoes Rapidas</h3>
        <div class="actions-grid">
          <a routerLink="/novo-agendamento" class="action-card bk-card bk-card-lift">
            <div class="action-icon" style="background: rgba(255, 56, 92, 0.1); color: #FF385C;">
              <mat-icon>add_circle</mat-icon>
            </div>
            <div class="action-text">
              <strong>Novo Agendamento</strong>
              <span>Criar um novo agendamento</span>
            </div>
          </a>
          <a routerLink="/agenda" class="action-card bk-card bk-card-lift">
            <div class="action-icon" style="background: rgba(0, 166, 153, 0.1); color: #00A699;">
              <mat-icon>calendar_today</mat-icon>
            </div>
            <div class="action-text">
              <strong>Ver Agenda</strong>
              <span>Visualizar agendamentos do dia</span>
            </div>
          </a>
          <a routerLink="/clientes" class="action-card bk-card bk-card-lift">
            <div class="action-icon" style="background: rgba(66, 139, 255, 0.1); color: #428BFF;">
              <mat-icon>people</mat-icon>
            </div>
            <div class="action-text">
              <strong>Gerenciar Clientes</strong>
              <span>Adicionar ou editar clientes</span>
            </div>
          </a>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div class="skeleton-grid" *ngIf="loading">
        <div class="skeleton-card" *ngFor="let i of [1,2,3,4]">
          <div class="sk-line" style="width: 40%; height: 20px;"></div>
          <div class="sk-line" style="width: 60%; height: 32px; margin-top: 12px;"></div>
          <div class="sk-line" style="width: 50%; height: 14px; margin-top: 8px;"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { animation: fadeIn 0.4s ease; }

    .hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .hero h1 {
      font-size: 32px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
    .hero p {
      font-size: 16px;
      color: var(--text-secondary);
      margin: 8px 0 0;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 32px;
    }

    .bk-kpi-change mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 300px;
      gap: 20px;
      margin-bottom: 32px;
    }
    .chart-card {
      padding: 24px;
    }
    .chart-card h3 {
      margin: 0 0 16px;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .chart-wrapper {
      position: relative;
      width: 100%;
      height: 240px;
    }
    .donut-wrapper {
      height: 220px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .quick-actions h3 {
      font-size: 20px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .action-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      text-decoration: none;
      cursor: pointer;
    }
    .action-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .action-icon mat-icon { font-size: 24px; }
    .action-text strong {
      display: block;
      font-size: 15px;
      color: var(--text-primary);
    }
    .action-text span {
      display: block;
      font-size: 13px;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    /* Skeleton */
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .skeleton-card {
      background: var(--card-bg);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--card-shadow);
    }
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

    /* Responsive */
    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
      .charts-grid { grid-template-columns: 1fr; }
      .chart-small { max-width: 400px; }
      .actions-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .hero h1 { font-size: 24px; }
      .kpi-grid { grid-template-columns: 1fr; }
      .skeleton-grid { grid-template-columns: 1fr 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('lineChart') lineChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barChart') barChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('donutChart') donutChartRef!: ElementRef<HTMLCanvasElement>;

  data: DashboardData | null = null;
  loading = true;
  firstName = '';
  greeting = '';

  private destroy$ = new Subject<void>();
  private charts: Chart[] = [];

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUserValue();
    this.firstName = user?.name?.split(' ')[0] || 'Usuario';
    this.setGreeting();

    this.dashboardService.getStats().pipe(takeUntil(this.destroy$)).subscribe({
      next: data => {
        this.data = data;
        this.loading = false;
        setTimeout(() => this.createCharts(), 100);
      },
      error: () => { this.loading = false; }
    });

    this.themeService.getTheme().pipe(takeUntil(this.destroy$)).subscribe(() => {
      if (this.data) {
        setTimeout(() => this.createCharts(), 50);
      }
    });
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.charts.forEach(c => c.destroy());
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private setGreeting(): void {
    const h = new Date().getHours();
    if (h < 12) this.greeting = 'Bom dia';
    else if (h < 18) this.greeting = 'Boa tarde';
    else this.greeting = 'Boa noite';
  }

  private createCharts(): void {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
    if (!this.data) return;

    const isDark = this.themeService.getThemeValue() === 'dark';
    const textColor = isDark ? '#A0A0A0' : '#717171';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

    // Line Chart - Appointments per day
    if (this.lineChartRef) {
      const labels = this.data.appointmentsPerDay.map(d => {
        const dt = new Date(d.date + 'T12:00:00');
        return dt.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' });
      });
      this.charts.push(new Chart(this.lineChartRef.nativeElement, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Agendamentos',
            data: this.data.appointmentsPerDay.map(d => d.count),
            borderColor: '#FF385C',
            backgroundColor: 'rgba(255, 56, 92, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#FF385C',
            pointRadius: 4,
            pointHoverRadius: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
            y: { beginAtZero: true, ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor } }
          }
        }
      }));
    }

    // Bar Chart - Top Services
    if (this.barChartRef) {
      this.charts.push(new Chart(this.barChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.data.topServices.map(s => s.serviceName),
          datasets: [{
            label: 'Quantidade',
            data: this.data.topServices.map(s => s.count),
            backgroundColor: ['#FF385C', '#00A699', '#428BFF', '#FFB400', '#9B59B6'],
            borderRadius: 8,
            borderSkipped: false,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { color: textColor, stepSize: 5 }, grid: { color: gridColor } }
          }
        }
      }));
    }

    // Donut Chart - Status distribution
    if (this.donutChartRef) {
      const statusColors: Record<string, string> = {
        Completed: '#00A699', Confirmed: '#428BFF', Scheduled: '#FFB400',
        Cancelled: '#FF385C', InProgress: '#9B59B6'
      };
      const statusLabels: Record<string, string> = {
        Completed: 'Concluido', Confirmed: 'Confirmado', Scheduled: 'Agendado',
        Cancelled: 'Cancelado', InProgress: 'Em Andamento'
      };
      this.charts.push(new Chart(this.donutChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: this.data.statusDistribution.map(s => statusLabels[s.status] || s.status),
          datasets: [{
            data: this.data.statusDistribution.map(s => s.count),
            backgroundColor: this.data.statusDistribution.map(s => statusColors[s.status] || '#ccc'),
            borderWidth: 0,
            spacing: 2,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '65%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor, padding: 12, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } }
            }
          }
        }
      }));
    }
  }
}
