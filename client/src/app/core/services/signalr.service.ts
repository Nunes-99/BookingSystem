import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Appointment } from '../models/appointment.model';
@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hub!: HubConnection;
  private status$ = new BehaviorSubject<'connected'|'disconnected'|'reconnecting'>('disconnected');
  start(): void {
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.apiUrl.replace('/api', '')}/hubs/appointments`)
      .withAutomaticReconnect([0, 2000, 5000, 10000]).build();
    this.hub.onreconnecting(() => this.status$.next('reconnecting'));
    this.hub.onreconnected(() => this.status$.next('connected'));
    this.hub.onclose(() => this.status$.next('disconnected'));
    this.hub.start().then(() => this.status$.next('connected'));
  }
  joinDateGroup(date: string): void { this.hub?.invoke('JoinDateGroup', date); }
  leaveDateGroup(date: string): void { this.hub?.invoke('LeaveDateGroup', date); }
  onAppointmentUpdated(): Observable<Appointment> {
    return new Observable(obs => this.hub?.on('AppointmentUpdated', (data: Appointment) => obs.next(data)));
  }
  getConnectionStatus(): Observable<string> { return this.status$.asObservable(); }
}
