import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ServiceItem } from '../models/service.model';
@Injectable({ providedIn: 'root' })
export class ServiceService {
  private url = `${environment.apiUrl}/services`;
  constructor(private http: HttpClient) {}
  getAll(): Observable<ServiceItem[]> { return this.http.get<ServiceItem[]>(this.url); }
}
