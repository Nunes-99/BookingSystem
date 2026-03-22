import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { DashboardData, DashboardStats, AppointmentsPerDay, TopService, StatusDistribution } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private url = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getStats(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.url}/stats`).pipe(
      catchError(() => {
        // Fallback mock data when endpoint is not available
        return of(this.getMockData());
      })
    );
  }

  private getMockData(): DashboardData {
    const today = new Date();
    const days: AppointmentsPerDay[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({
        date: d.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 12) + 3
      });
    }
    return {
      stats: {
        todayAppointments: 8,
        monthRevenue: 12450,
        occupancyRate: 72,
        activeClients: 156,
        todayAppointmentsChange: 12,
        monthRevenueChange: 8,
        occupancyRateChange: -3,
        activeClientsChange: 5
      },
      appointmentsPerDay: days,
      topServices: [
        { serviceName: 'Corte de Cabelo', count: 45 },
        { serviceName: 'Barba', count: 32 },
        { serviceName: 'Coloracao', count: 18 },
        { serviceName: 'Hidratacao', count: 15 },
        { serviceName: 'Manicure', count: 12 }
      ],
      statusDistribution: [
        { status: 'Completed', count: 120 },
        { status: 'Confirmed', count: 35 },
        { status: 'Scheduled', count: 22 },
        { status: 'Cancelled', count: 15 },
        { status: 'InProgress', count: 8 }
      ]
    };
  }
}
