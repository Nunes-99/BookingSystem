import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Professional } from '../models/professional.model';
import { TimeSlot } from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class ProfessionalService {
  private url = `${environment.apiUrl}/professionals`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Professional[]> {
    return this.http.get<Professional[]>(this.url);
  }

  getById(id: number): Observable<Professional> {
    return this.http.get<Professional>(`${this.url}/${id}`);
  }

  getAvailableSlots(profId: number, date: string, serviceId: number): Observable<TimeSlot[]> {
    const p = new HttpParams().set('date', date).set('serviceId', serviceId);
    return this.http.get<TimeSlot[]>(`${this.url}/${profId}/available-slots`, { params: p });
  }

  create(data: any): Observable<number> {
    return this.http.post<number>(this.url, data);
  }

  update(id: number, data: any): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  updateSchedule(id: number, schedules: any[]): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}/schedule`, { schedules });
  }

  toggleActive(id: number): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}/toggle-active`, {});
  }
}
