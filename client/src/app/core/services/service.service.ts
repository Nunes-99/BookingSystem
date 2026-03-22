import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ServiceItem } from '../models/service.model';

@Injectable({ providedIn: 'root' })
export class ServiceService {
  private url = `${environment.apiUrl}/services`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ServiceItem[]> {
    return this.http.get<ServiceItem[]>(this.url);
  }

  getById(id: number): Observable<ServiceItem> {
    return this.http.get<ServiceItem>(`${this.url}/${id}`);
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
}
