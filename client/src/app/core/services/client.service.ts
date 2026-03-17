import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Client } from '../models/client.model';
import { PagedResult } from '../models/paged-result.model';
@Injectable({ providedIn: 'root' })
export class ClientService {
  private url = `${environment.apiUrl}/clients`;
  constructor(private http: HttpClient) {}
  getAll(search?: string, page = 1, pageSize = 10): Observable<PagedResult<Client>> {
    let p = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) p = p.set('search', search);
    return this.http.get<PagedResult<Client>>(this.url, { params: p });
  }
  getById(id: number): Observable<any> { return this.http.get(`${this.url}/${id}`); }
  create(data: any): Observable<number> { return this.http.post<number>(this.url, data); }
  update(id: number, data: any): Observable<void> { return this.http.put<void>(`${this.url}/${id}`, data); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
