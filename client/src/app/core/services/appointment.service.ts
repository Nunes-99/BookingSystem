import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Appointment } from '../models/appointment.model';
@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private url = `${environment.apiUrl}/appointments`;
  constructor(private http: HttpClient) {}
  getAll(date?: string, profId?: number, status?: string): Observable<Appointment[]> {
    let p = new HttpParams();
    if (date) p = p.set('date', date);
    if (profId) p = p.set('profId', profId);
    if (status) p = p.set('status', status);
    return this.http.get<Appointment[]>(this.url, { params: p });
  }
  getToday(): Observable<Appointment[]> { return this.http.get<Appointment[]>(`${this.url}/today`); }
  create(data: any): Observable<Appointment> { return this.http.post<Appointment>(this.url, data); }
  updateStatus(id: number, status: string, cancelReason?: string): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.url}/${id}/status`, { status, cancelReason });
  }
}
